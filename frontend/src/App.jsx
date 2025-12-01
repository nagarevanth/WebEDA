import React, { useState, useEffect } from 'react'
import Cell from './components/Cell.jsx'
import { submitNotebook, resetSession } from './api.js'
import Sidebar from './components/Sidebar.jsx'
import Navbar from './components/Navbar.jsx'
import { useNavigate } from 'react-router-dom'

// Helper function is now named getInitialState and returns an object
function getInitialState() {
  try {
    const savedCellsJSON = localStorage.getItem('notebook-cells');
    if (savedCellsJSON) {
      const savedCells = JSON.parse(savedCellsJSON);
      return {
        cells: savedCells.map(cell => ({
          ...cell,
          output: null,
          running: false,
          options: cell.options || {},
          description: cell.description || '',
          subtask: cell.subtask || ''
        })),
        loadedFromStorage: true, // IMPORTANT: Flag that we loaded successfully
      };
    }
  } catch (error) {
    console.error('Error loading saved cells:', error);
  }

  return {
    cells: [initialCell()],
    loadedFromStorage: false,
  };
}

export default function App() {
  const [initialState] = useState(getInitialState);
  const [cells, setCells] = useState(initialState.cells);
  const navigate = useNavigate()

  useEffect(() => {
    if (!initialState.loadedFromStorage) {
      console.log("No saved state found (due to refresh). Resetting backend session.");
      resetSession().catch(err => console.error('Failed to reset session:', err));
    } else {
      console.log("State loaded from storage. Backend is preserved.");
    }
  }, []);


  useEffect(() => {
    const cellsToStore = cells.map(cell => ({
      action: cell.action,
      params: cell.params,
      options: cell.options || {},
      description: cell.description || '',
      subtask: cell.subtask || ''
    }));
    localStorage.setItem('notebook-cells', JSON.stringify(cellsToStore));
  }, [cells])


  useEffect(() => {
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    const handleUnload = () => {
      localStorage.removeItem('notebook-cells');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('unload', handleUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('unload', handleUnload);
    };
  }, []);

  const addCell = () => setCells([...cells, initialCell()])

  const onRun = (index, preview) => {
    // optional hook per cell run
  }

  const onSubmit = async () => {
    try {
      const blob = await submitNotebook(cells)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'notebook-log.txt'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } 
    catch (err) {
      alert('Failed to submit notebook: ' + err.message)
      console.error(err)
    }
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <header>
          <div className="header-left">
            <h3>Data Analysis</h3>
          </div>
        </header>

        <div className="content">
          <div className="note-box">
          <p><strong>Note:</strong> Only need to do <strong>3–4 Subtasks</strong>.</p>
        </div>
          {cells.map((cell, idx) => (
            <Cell
              key={idx}
              index={idx}
              cells={cells}
              setCells={setCells}
              onRun={onRun}
            />
          ))}
          <div className="footer">
            <button
              onClick={() => {
                if (cells.length > 0 && !cells[cells.length - 1].output) {
                  alert('Please run the last cell before adding a new one.');
                } else {
                  addCell();
                }
              }}
            >
              Add Code Snippet
            </button>
            <button onClick={onSubmit} className="primary">
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function initialCell(){
  return { action: '', params: {}, output: null, options: {}, description: '', subtask: ''}
}