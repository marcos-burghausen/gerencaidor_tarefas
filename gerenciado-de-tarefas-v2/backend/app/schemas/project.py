from pydantic import BaseModel, ConfigDict, Field


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str = ""
    color: str = "#1f6feb"


class ProjectUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    color: str | None = None


class ProjectResponse(BaseModel):
    id: int
    owner_id: int
    name: str
    description: str
    color: str

    model_config = ConfigDict(from_attributes=True)