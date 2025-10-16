from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

ssn_database = {}

class Person(BaseModel):
    ssn: str
    first_name: str
    last_name: str
    date_of_birth: Optional[str] = None
    address: Optional[str] = None

class PersonResponse(BaseModel):
    ssn: str
    first_name: str
    last_name: str
    date_of_birth: Optional[str]
    address: Optional[str]

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/persons", response_model=PersonResponse)
async def create_person(person: Person):
    if person.ssn in ssn_database:
        raise HTTPException(status_code=400, detail="SSN already exists")
    ssn_database[person.ssn] = person.dict()
    return person

@app.get("/api/persons", response_model=List[PersonResponse])
async def get_all_persons():
    return list(ssn_database.values())

@app.get("/api/persons/{ssn}", response_model=PersonResponse)
async def get_person(ssn: str):
    if ssn not in ssn_database:
        raise HTTPException(status_code=404, detail="Person not found")
    return ssn_database[ssn]

@app.put("/api/persons/{ssn}", response_model=PersonResponse)
async def update_person(ssn: str, person: Person):
    if ssn not in ssn_database:
        raise HTTPException(status_code=404, detail="Person not found")
    if person.ssn != ssn:
        raise HTTPException(status_code=400, detail="SSN in URL does not match SSN in body")
    ssn_database[ssn] = person.dict()
    return person

@app.delete("/api/persons/{ssn}")
async def delete_person(ssn: str):
    if ssn not in ssn_database:
        raise HTTPException(status_code=404, detail="Person not found")
    del ssn_database[ssn]
    return {"message": "Person deleted successfully"}
