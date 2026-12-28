from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, Column, Integer, Text
from sqlalchemy.orm import declarative_base, sessionmaker
import json

app = FastAPI(title="AI Portfolio Builder API")

# CORS Configuration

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


# Database Configuration
DATABASE_URL = "sqlite:///./portfolio.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


# Database Model
class Portfolio(Base):
    __tablename__ = "portfolios"

    id = Column(Integer, primary_key=True)
    data = Column(Text, nullable=False)


Base.metadata.create_all(bind=engine)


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
        "message": "AI Portfolio Builder API is running"
    }


# Save Portfolio
@app.post("/portfolio")
def save_portfolio(portfolio: PortfolioData):
    db = SessionLocal()

    try:
        record = Portfolio(
            data=json.dumps(portfolio.model_dump())
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        return {
            "message": "Portfolio saved successfully",
            "id": record.id
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save portfolio"
        )

    finally:
        db.close()


# Get Portfolio
@app.get("/portfolio/{portfolio_id}")
def get_portfolio(portfolio_id: int):
    db = SessionLocal()

    try:
        record = db.get(Portfolio, portfolio_id)

        if not record:
            raise HTTPException(
                status_code=404,
                detail="Portfolio not found"
            )

        return json.loads(record.data)

    finally:
        db.close()


# Free About Me Generator
@app.post("/generate-about")
def generate_about(data: AboutRequest):

    name = data.name.strip()
    role = data.role.strip()
    education = data.education.strip()
    skills = data.skills.strip()
    projects = data.projects.strip()

    sentences = []

    # Name and Role
    if name:
        sentences.append(
            f"My name is {name}, and I am a {role}."
        )
    else:
        sentences.append(
            f"I am a {role}."
        )

    # Education
    if education:
        sentences.append(
            f"My educational background includes {education}."
        )

    # Skills
    if skills:
        sentences.append(
            f"My technical skills include {skills}."
        )

    # Projects
    if projects:
        sentences.append(
            f"My project experience includes {projects}."
        )

    # Closing Sentence
    sentences.append(
        "I look forward to expanding my knowledge, "
        "building practical solutions, and growing "
        "professionally."
    )

    about = " ".join(sentences)

    return {
        "about": about
    }