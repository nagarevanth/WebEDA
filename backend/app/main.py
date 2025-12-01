from fastapi import FastAPI, Response, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
import pandas as pd
import numpy as np
from io import StringIO
import uuid
import pickle
import os
from .actions import NotebookEngine, ActionError

app = FastAPI(title="Dropdown Notebook API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------
# Session management
# --------------------
SESSIONS_FILE = "sessions.pkl"
sessions: Dict[str, NotebookEngine] = {}

# def _load_sessions():
#     global sessions
#     if os.path.exists(SESSIONS_FILE):
#         try:
#             with open(SESSIONS_FILE, "rb") as f:
#                 sessions = pickle.load(f)
#             print(f"[sessions] Loaded {len(sessions)} sessions from {SESSIONS_FILE}")
#         except Exception as e:
#             print(f"[sessions] Failed to load sessions from {SESSIONS_FILE}: {e}")
#             sessions = {}
#     else:
#         sessions = {}

# def _save_sessions():
#     try:
#         with open(SESSIONS_FILE, "wb") as f:
#             pickle.dump(sessions, f)
#         # print(f"[sessions] Saved {len(sessions)} sessions")
#     except Exception as e:
#         print(f"[sessions] Failed to save sessions: {e}")

def get_engine(session_id: str) -> NotebookEngine:
    """Get or create a NotebookEngine for a given session_id."""
    if not session_id:
        raise HTTPException(status_code=400, detail="Missing session_id")
    engine = sessions.get(session_id)
    if engine is None:
        engine = NotebookEngine(data_dir="./data")
        sessions[session_id] = engine
        # _save_sessions()
    return engine

# @app.on_event("startup")
# def _on_startup():
#     _load_sessions()

# @app.on_event("shutdown")
# def _on_shutdown():
#     _save_sessions()


# --------------------
# Models
# --------------------
class Cell(BaseModel):
    action: str | None = None
    params: Dict[str, Any] | None = None
    idx: int | None = None
    description: str | None = None
    subtask: str | None = None

class CellsIn(BaseModel):
    cells: List[Dict[str, Any]]


class TableRequest(BaseModel):
    table: str
    index: int

class UniqueValuesRequest(BaseModel):
    table: str
    column: str
    search: str = ""
    idx: int = -1
    limit: int = 20

class RemoveCellRequest(BaseModel):
    idx: int

# --------------------
# Helpers
# --------------------
def df_preview(df: pd.DataFrame, limit: int = 20):
    preview = df.head(limit)
    
    return {
        "columns": list(preview.columns),
        "rows": preview.to_dict(orient="records")
    }

def sanitize_df(df: pd.DataFrame, limit: int = 20):
    preview = df.head(limit).copy()
    # Replace infinite values with NaN
    preview = preview.replace([np.inf, -np.inf], np.nan)
    # Replace all NaN values (including pandas NaN) with None
    preview = preview.where(pd.notna(preview), None)  # NaN → None
    
    # Convert to dict and handle any remaining problematic values
    records = preview.to_dict(orient="records")
    
    # Additional safety check for any remaining NaN values
    def clean_record(record):
        cleaned = {}
        for key, value in record.items():
            if pd.isna(value) or (isinstance(value, float) and np.isnan(value)):
                cleaned[key] = None
            else:
                cleaned[key] = value
        return cleaned
    
    cleaned_records = [clean_record(record) for record in records]
    
    return {
        "columns": list(preview.columns),
        "rows": cleaned_records
    }

# --------------------
# Routes
# --------------------
@app.post("/new-session")
def new_session():
    sid = str(uuid.uuid4())
    sessions[sid] = NotebookEngine(data_dir="./data")
    # _save_sessions()
    return {"session_id": sid}

@app.post("/reset-session")
def reset_session(session_id: str = Query(..., description= "Session_Id for Multi-user isolation")):
    try:
        engine = get_engine(session_id)
        engine.load_base()
        return {"success": True, "message": "Session reset successfully."}
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An internal server error occurred.")

@app.post("/run")
def run(inb: Cell, session_id: str = Query(..., description= "Session_Id for Multi-user isolation")):
    try:
        print("Running pipeline with cell:", inb)
        engine = get_engine(session_id)
        cell_list = [{"action": inb.action, "params": inb.params, "idx": inb.idx, "description": inb.description, "subtask": inb.subtask}]
        df1, df1_shape, df2, df2_shape, logs = engine.run_cell(cell_list)
        print("DataFrame 1 shape:", df1_shape)
        print("DataFrame 2 shape:", df2_shape)
        print("Pipeline run complete. Logs:", logs)
        return {
            "snapshots": [{
                "table1_preview": sanitize_df(df1),
                "table1_shape": df1_shape,
                "table2_preview": sanitize_df(df2),
                "table2_shape": df2_shape
            }],
            "logs": logs
        }
    except ActionError as e:
        print(f"Error occured is: ",e)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An internal server error occurred.")

@app.post("/remove-cell")
def remove_cell(req: RemoveCellRequest, session_id: str = Query(..., description= "Session_Id for Multi-user isolation")):
    try:
        engine = get_engine(session_id)
        engine.remove_cell(req.idx)
        # _save_sessions()
        return { "success": True }      
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An internal server error occurred.")

@app.post("/columns")
def columns(inb: CellsIn, session_id: str = Query(..., description= "Session_Id for Multi-user isolation")):
    try:
        engine = get_engine(session_id)
        cols = engine.columns_after(inb.cells)
        # _save_sessions()
        return { "columns": cols }
    except ActionError as e:
        print(f"Error occured is: ",e)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An internal server error occurred.")


@app.post("/tablecolumns")
def tablecolumns(req: TableRequest, session_id: str = Query(..., description= "Session_Id for Multi-user isolation")):
    try:
        table = req.table
        idx = req.index
        print("Getting table columns for table:", table)
        print("Using idx:", idx)
        engine = get_engine(session_id)
        cols = engine.table_columns(table, idx)
        print(cols)
        return { "columns": cols }
    except ActionError as e:
        print(f"Error occured is: ",e)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An internal server error occurred.")


@app.post("/submit")
def submit(inb: CellsIn, session_id: str = Query(..., description= "Session_Id for Multi-user isolation")):
    try:
        engine = get_engine(session_id)
        for i, cell in enumerate(inb.cells):
            cell['idx'] = i
        logs = engine.run_pipeline(inb.cells)
        # _save_sessions()
        if(len(logs) >= 10):
            log_text = "\n".join(logs)
            buf = StringIO()
            buf.write(log_text)
            data = buf.getvalue().encode('utf-8')
            headers = {
                "Content-Disposition": "attachment; filename=notebook-log.txt"
            }
            return Response(content=data, media_type="text/plain", headers=headers)
        else:
            raise ActionError("Minimum number steps are 10. Please Try adding more 'Steps'!") 
    
    except ActionError as e:
        print(f"Error occured is: ",e)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An internal server error occurred.")


@app.post("/unique_values")
def unique_values(req: TableRequest, session_id: str = Query(..., description= "Session_Id for Multi-user isolation")):
    try:
        table = req.table
        idx = req.index
        cols = tablecolumns(req)
        print("Getting unique values for table:", table)
        print("Using idx:", idx)
        engine = get_engine(session_id)
        uniques = engine.unique_values(table, cols, idx)
        return { "unique_values": uniques }
    except ActionError as e:
        print(f"Error occured is: ",e)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An internal server error occurred.")


@app.post("/unique-values")
def unique_values(req: UniqueValuesRequest, session_id: str = Query(..., description= "Session_Id for Multi-user isolation")):
    try:
        engine = get_engine(session_id)
        values = engine.unique_column_values(
            table=req.table,
            column=req.column,
            search=req.search,
            idx=req.idx,
            limit=req.limit
        )
        return {"values": values}
    except ActionError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        raise HTTPException(status_code=500, detail="An internal server error occurred.")