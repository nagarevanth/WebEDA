# Dropdown Notebook (React + FastAPI)
A minimal "notebook-like" UI where each cell is a set of dropdowns (no free-form code).

- Run a single cell to see a dataframe preview below it.

- Add more "code snippet" cells.

- Submit re-runs all cells and returns a downloadable log file with only those cells.

## Tech
- Frontend: React + Vite

- Backend: FastAPI + pandas

- API: REST


## Layout

```
dropdown-notebook/
  frontend/
    package.json           # Dependencies + scripts
    vite.config.js         # Vite dev server config
    index.html             # App shell
    src/
      main.jsx             # React entry
      App.jsx              # Notebook container (Add cell, Submit)
      api.js               # REST calls
      styles.css           # Basic styling
      components/
        Cell.jsx           # One notebook cell: action dropdowns, run button, output table
  backend/
    requirements.txt       # Python deps
    app/
      main.py              # FastAPI app & REST endpoints
      actions.py           # Pipeline engine & actions
    data/
      Loan.csv             # Example dataset used by actions
      Borrower.csv         # Example dataset used by actions

```


## How to run

1. Start backend (FastAPI)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

```

2. Start frontend (React + Vite)

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev 
# Open http://localhost:5173 in your browser
```

## How it works
- Dynamic dropdowns: when Action is Group or Filter, the frontend calls POST /columns with all cells before the current one; the backend simulates the pipeline up to that point and returns available column names.

- Run a cell: clicking Run calls POST /run with cells up to that index. The backend executes the pipeline and returns a 20-row preview for display.

- Submit: clicking Submit calls POST /submit with all cells. Backend replays the whole pipeline and returns a text file (notebook-log.txt) for download that only includes those cells' logs.

## Supported actions

- `Filter` → params: column, op (==, !=, >, <, contains), value

- `Group` → params: group_by (column name), agg_col (column to aggregate), agg_func (sum, mean, count, etc.)

- `Join` → params: table_1 and table_2

- `Back` → no params