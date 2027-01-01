
import os
import json
import time

import firebase_admin
from firebase_admin import credentials, firestore

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="AI Portfolio Builder API")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://ai-portfolio-builder-bice.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Firebase Configuration
firebase_config = os.getenv("FIREBASE_SERVICE_ACCOUNT")

if not firebase_config:
    raise RuntimeError(
        "FIREBASE_SERVICE_ACCOUNT environment variable is missing"
    )

service_account_info = json.loads(firebase_config)

if not firebase_admin._apps:
    cred = credentials.Certificate(service_account_info)
    firebase_admin.initialize_app(cred)

db = firestore.client()


# Portfolio Request Model
class PortfolioData(BaseModel):
    profile: dict
    projects: list
    certificates: list
    template: str


# About Me Request Model
class AboutRequest(BaseModel):
    name: str = Field(default="", max_length=200)
    role: str = Field(min_length=1, max_length=200)
    education: str = Field(default="", max_length=500)
    skills: str = Field(default="", max_length=2000)
    projects: str = Field(default="", max_length=3000)


# Home API
@app.get("/")
def home():
    return {
        "message": "AI Portfolio Builder API is running with Firebase"
    }


# Save Portfolio
@app.post("/portfolio")
def save_portfolio(portfolio: PortfolioData):
    try:
        portfolio_id = int(time.time() * 1000)

        portfolio_data = portfolio.model_dump()

        db.collection("portfolios").document(
            str(portfolio_id)
        ).set(portfolio_data)

        return {
            "message": "Portfolio saved successfully",
            "id": portfolio_id
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail="Failed to save portfolio"
        )


# Get Portfolio
@app.get("/portfolio/{portfolio_id}")
def get_portfolio(portfolio_id: int):
    try:
        record = db.collection("portfolios").document(
            str(portfolio_id)
        ).get()

        if not record.exists:
            raise HTTPException(
                status_code=404,
                detail="Portfolio not found"
            )

        return record.to_dict()

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to load portfolio"
        )


# About Me Generator
@app.post("/generate-about")
def generate_about(data: AboutRequest):

    name = data.name.strip()
    role = data.role.strip()
    education = data.education.strip()
    skills = data.skills.strip()
    projects = data.projects.strip()

    sentences = []

    if name:
        sentences.append(
            f"My name is {name}, and I am a {role}."
        )
    else:
        sentences.append(f"I am a {role}.")

    if education:
        sentences.append(
            f"My educational background includes {education}."
        )

    if skills:
        sentences.append(
            f"My technical skills include {skills}."
        )

    if projects:
        sentences.append(
            f"My project experience includes {projects}."
        )

    sentences.append(
        "I look forward to expanding my knowledge, "
        "building practical solutions, and growing "
        "professionally."
    )

    return {
        "about": " ".join(sentences)
    }
