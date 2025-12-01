import React, { useEffect, useState } from 'react'
import { fetchColumns, fetchTableColumns, runCell, fetchUniqueValues, removeCell } from '../api'

const ACTIONS = [
  { value: 'JOIN', label: 'JOIN' },
  { value: 'FILTER', label: 'FILTER' },
  { value: 'GROUP', label: 'GROUP' },
  { value: 'BACK', label: 'BACK' },
  // { value: 'STOP', label: 'STOP' },
]

const TABLES = [
  { value: 'Loan', label: 'Loan' },
  { value: 'Borrower', label: 'Borrower' },
]

const AGG_FUNC = [
  { value: 'SUM', label: 'SUM' },
  { value: 'AVG', label: 'AVG' },
  { value: 'COUNT', label: 'COUNT' },
  { value: 'MAX', label: 'MAX' },
  { value: 'MIN', label: 'MIN' },
]

const SUBTASKS = [
  { value: 'None', label: 'None' },
  { value: '1. Relation between purpose and Loan features', label: '1. Relation between purpose and Loan features' },
  { value: '2. How employmnet effects money of borrower', label: '2. How employmnet effects money of borrower' },
  { value: '3. CreditHistory Vs Interest rates', label: '3. CreditHistory Vs Interest rates' },
  { value: '4. AnnualIncome Vs Interest rates', label: '4. AnnualIncome Vs Interest rates' },
  { value: '5. Analyze differences across loan grades', label: '5. Analyze differences across loan grades' },
  { value: '6. Investigate income, debt, and borrowing behavior', label: '6. Investigate income, debt, and borrowing behavior' },
  { value: '7. Do Higher interest rates have high defaults', label: '7. Do Higher interest rates have high defaults' },
  { value: '8. Realtion between dti and living of borrower', label: '8. Realtion between dti and living of norrower' },
  { value: '9. LoanStatus vs Home', label: '9. LoanStatus vs Home' },
  { value: '10.Investigate loan grade, income, and current credit lines', label: '10.Investigate loan grade, income, and current credit lines' },
  { value: '11.Examine loan purpose trends', label: '11.Examine loan purpose trends' },
  { value: '12.Study joint vs individual applications', label: '12.Study joint vs individual applications' },
  { value: '13.LoanStatus Vs Employment', label: '13.LoanStatus Vs Employment' },
  { value: '14.Explore credit history length and loan outcomes', label: '14.Explore credit history length and loan outcomes' },
  { value: '15.Patterns in monthly paymenst among grades', label: '15.Patterns in monthly paymenst among grades' },
  { value: '16.Relation between income verification and delays of loan', label: '16.Relation between income verification and delays of loan' },
  { value: '17.Investiage Home improvement purpose across states', label: '17.Investiage Home improvement purpose across states' },
  { value: '18.Investigate interest rates and risk trade-offs', label: '18.Investigate interest rates and risk trade-offs' },
  { value: '19.Loan status over the time', label: '19.Loan status over the time' },
  { value: '20.Borrowers with an annual income above $60k', label: '20.Borrowers with an annual income above $60k' },
]

export default function Cell({ index, cells, setCells, onRun }) {
  const cell = cells[index]
  console.log("Rendering cell", index, cell)

  const setCell = (patch) => {
    const updated = [...cells]
    updated[index] = { ...updated[index], ...patch }
    console.log("Updating cell:", index, "to", updated[index])
    setCells(updated)
  }

  const onActionChange = async (e) => {
    const action = e.target.value
    console.log('Action changed to', action)
    let defaultParams = {};
    if (action === "JOIN") {
      defaultParams = { table1: "", table2: "" };
    } else if (action === "FILTER") {
      defaultParams = { table: "", column: "", op: "", value: "" };
    } else if (action === "GROUP") {
      defaultParams = { table: "", grp_column: "", agg_column: "None", agg_func: "" };
    }
  
    // First, update the cell with the chosen action
    setCell({
      action,
      params: defaultParams,
      output: null,
      running: false,
      options: {}
    })
  }

  const onSubtaskChange = (e) => {
    const subtask = e.target.value
    console.log('Subtask changed to', subtask)
    setCell({ subtask })
  }
  

  const updateParam = (key, value) => {
    const params = { ...(cell.params || {}) }
    params[key] = value
    setCell({ params })
  }

  const remove = async() => {
    if (index === 0) return // don't remove first cell
    const flag = cell.output && Object.keys(cell.output).length > 0
    if (flag) {
      const res = await removeCell(index)
      const updated = [...cells]
      updated.splice(index, 1)
      setCells(updated)
    } else {
      const updated = [...cells]
      updated.splice(index, 1)
      setCells(updated)
    }
  }

  const run = async () => {
    setCell({ running: true })
    try {
      const singlecell = cells.slice(index, index + 1)[0]
      console.log("Running cell", index, singlecell)
      console.log(singlecell.action, singlecell.params)
      const res = await runCell(singlecell.action, singlecell.params, index, singlecell.description, singlecell.subtask)
      const last = res.snapshots[0]
      setCell({ 
        output: {
          table1: last.table1_preview,
          shape1: last.table1_shape,
          table2: last.table2_preview,
          shape2: last.table2_shape,
        },
        running: false
      })
      console.log("Run result for cell", index, res)
      onRun(index, last.preview)
    } catch (e) {
      console.error(e)
      setCell({ running: false })
    }
  }

  const loadOptions = async (table) => {
    console.log("Loading options for cell", index);
    console.log("Table selected:", table);
    if (table) {
      try {
        const res = await fetchTableColumns(table, index);
        const columns = Array.isArray(res) ? res : res.columns;
        setCell({ options: { columns } });
      } catch (error) {
        console.error('Error fetching columns:', error);
      }
    }
  }

  const renderControls = () => {
    if (cell.action === 'JOIN') {
      return (
        <>
          <label className="muted">Table1</label>
          <select value={cell.params?.table1} onChange={(e)=>updateParam('table1', e.target.value)}>
            <option value="">Select table</option>
            {TABLES.map(a=>(<option key={a.value} value={a.value}>{a.label}</option>))}
          </select>
          <label className="muted">Table2</label>
          <select value={cell.params?.table2} onChange={(e)=>updateParam('table2', e.target.value)}>
            <option value="">Select table</option>
            {TABLES.map(a=>(<option key={a.value} value={a.value}>{a.label}</option>))}
          </select>
        </>
      )
    }
    else if (cell.action === 'FILTER') {
      const cols = Array.isArray(cell.options?.columns) ? cell.options.columns : [];
      const selectedColumn = cols.find(c => c.name === cell.params?.column);
      const isStringColumn = selectedColumn?.type.includes('object') || selectedColumn?.type.includes('string');
      const isNumericColumn = selectedColumn?.type.includes('int') || selectedColumn?.type.includes('float');
      
      let availableOperators = [];
      if (isStringColumn) {
        availableOperators = ['==', '!=', 'contains'];
      } else if (isNumericColumn) {
        availableOperators = ['==', '!=', '>', '<', '>=', '<='];
      }

      return (
      <>
        <label className="muted">Table</label>
        <select value={cell.params?.table} onChange={async (e)=> {
          const newTable = e.target.value;
          try {
            const res = await fetchTableColumns(newTable, index);
            const columns = Array.isArray(res) ? res : res.columns;
            setCell({
              params: { ...cell.params, table: newTable, column: '' }, // Reset column
              options: { columns }
            });
          } catch (error) {
            console.error('Error fetching columns:', error);
            setCell({
              params: { ...cell.params, table: newTable, column: '' },
              options: { columns: [] }
            });
          }
        }}>
        <option value="">Select table</option>
        {TABLES.map(a=>(<option key={a.value} value={a.value}>{a.label} </option>))}
        </select>
        
        <label className="muted">Column</label>
        <select value={cell.params?.column || ''} onChange={(e)=>{
          setCell({
            params: { ...cell.params, column: e.target.value, op: '', value: '' },
            options: { ...cell.options, values: [] }
        });
        }}>
        <option value="" disabled>Pick column</option>
        {cols.map(c=><option key={c.name} value={c.name}>{c.name} ({(c.type)})</option>)}
        </select>

        <label className="muted">Operator</label>
        <select value={cell.params?.op || ''}
        onChange={(e)=>updateParam('op', e.target.value)}>
          <option value="" disabled>Pick operator</option>
          {availableOperators.map(op => (<option key={op} value={op}>{op}</option>))}
        </select>

        {/* <label className="muted">Value</label>
        <div style={{ position: 'relative' }}>
          <input
            className="dropdown-search"
            style={{ width: '100%', padding: '6px', borderRadius: 4, border: '1px solid #ccc', marginBottom: 8 }}
            value={cell.options?.search || ''}
            onChange={async (e) => {
              const search = e.target.value;
              setCell({ options: { ...cell.options, search } });
              if (cell.params?.table && cell.params?.column) {
                try {
                  const res = await fetchUniqueValues({
                    table: cell.params.table,
                    column: cell.params.column,
                    search,
                    idx: index,
                    limit: null // fetch all
                  });
                  setCell({ options: { ...cell.options, values: res.values, search } });
                } catch {
                  setCell({ options: { ...cell.options, values: [], search } });
                }
              }
            }}
            placeholder="Type to search..."
          />
          <select
            value={cell.params?.value || ''}
            onChange={e => updateParam('value', e.target.value)}
            style={{ width: '100%', padding: '6px', borderRadius: 4, border: '1px solid #ccc' }}
          >
            <option value="" disabled>Pick value</option>
            {(Array.isArray(cell.options?.values) ? cell.options.values : []).map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div> */}
        <label className="muted">Value</label>
        <DropdownWithSearch 
          table={cell.params?.table} 
          column={cell.params?.column} 
          idx={index} 
          onSelect={val => updateParam('value', val)} 
          initialValue={cell.params?.value} // Pass the current value
        />
      </>
      )
    }
    else if (cell.action === 'GROUP') {
      const cols = Array.isArray(cell.options?.columns) ? cell.options.columns : [];
      return (
        <>
          <label className="muted">Table</label>
          <select
            value={cell.params?.table}
            onChange={async (e) => {
              const newTable = e.target.value;
              try {
                const res = await fetchTableColumns(newTable, index);
                const columns = Array.isArray(res) ? res : res.columns;
                console.log(columns);
                setCell({
                  params: { ...cell.params, table: newTable, column: '' },
                  options: { columns }
                });
              } catch (error) {
                console.error('Error fetching columns:', error);
                setCell({
                  params: { ...cell.params, table: newTable, column: '' },
                  options: { columns: [] }
                });
              }
            }}
          >
            <option value="">Select table</option>
            {TABLES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>

          <label className="muted">Grouping Column</label>
          <select
            value={cell.params?.grp_column || ''}
            onChange={(e) => updateParam('grp_column', e.target.value)}
          >
            <option value="" disabled>
              Pick column
            </option>
            {cols.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.type})
              </option>
            ))}
          </select>

          <label className="muted">Aggregation Column</label>
          <select
            value={cell.params?.agg_column || ''}
            onChange={(e) => updateParam('agg_column', e.target.value)}
          >
            <option value="" disabled>
              Pick column
            </option>
            <option value="None">None</option>
            {cols.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.type})
              </option>
            ))}
          </select>

          {cell.params?.agg_column !== 'None' && (
            <>
              <label className="muted">Aggregation Function</label>
              <select
                value={cell.params?.agg_func}
                onChange={(e) => updateParam('agg_func', e.target.value)}
              >
                <option value="">Select Agg_Func</option>
                {AGG_FUNC.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </>
          )}
        </>
      );
    }

    if (!cell.action || cell.action === 'BACK' || cell.action === 'STOP') return null
    return null
  }

  // Fetch unique values for value dropdown when table/column changes
  useEffect(() => {
    const fetchValues = async () => {
      if (cell.action === 'FILTER' && cell.params?.table && cell.params?.column) {
        try {
          const res = await fetchUniqueValues({
            table: cell.params.table,
            column: cell.params.column,
            idx: index,
            limit: 1000
          });
          setCell({
            options: {
              ...cell.options,
              values: res.values
            }
          });
        } catch (e) {
          setCell({
            options: {
              ...cell.options,
              values: []
            }
          });
        }
      }
    };
    fetchValues();
  }, [cell.params?.table, cell.params?.column]);

  return (
    <div className="card">
      <label className='cell-step'>Step {index + 1} : </label>
      <div className="cell-controls">
        <div className="row">

          <label className='muted'>Subtask</label>
          <select value={cell.subtask} onChange={onSubtaskChange}>
            <option value="">Select Subtask</option>
            {SUBTASKS.map(a=>(<option key={a.value} value={a.value}>{a.label}</option>))}
          </select>

          <label className="muted">Action</label>
          <select value={cell.action} onChange={onActionChange}>
            <option value="">Select Action</option>
            {ACTIONS.map(a=>(<option key={a.value} value={a.value}>{a.label}</option>))}
          </select>
          {renderControls()}
        </div>
        <div className="actions">
          <button onClick={remove} className="primary">Delete</button>
          <button onClick={run} className="primary">{cell.running ? 'Running...' : 'Run'}</button>
        </div>
      </div>
      <div className="cell-description">
        <textarea
          placeholder="Add a description for this step (this will be logged)..."
          value={cell.description || ''}
          onChange={(e) => setCell({ description: e.target.value })}
        />
      </div>

      {cell.output && (
        <div className='cell-output'>
          <div className="tables-container">
            <div className="table-wrapper">
              <div className='table-header'>
                <h4 style={{margin: 0}}>
                  Loan <span className="muted">({cell.output.shape1[0]},{cell.output.shape1[1]})</span>
                </h4>
              </div>
              <Table data={cell.output.table1} />
            </div>
            <div className="table-wrapper">
              <div className='table-header'>
                <h4 style={{margin: 0}}>
                  Borrower <span className="muted">({cell.output.shape2[0]},{cell.output.shape2[1]})</span>
                </h4>
              </div>
              <Table data={cell.output.table2} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Table({ data }) {
  if (!data || !data.columns || !data.rows) return null
  return (
    <div>
      <table>
        <thead>
          <tr>{data.columns.map(c => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {data.rows.map((r, i)=>(
            <tr key={i}>
              {data.columns.map(c => <td key={c}>{String(r[c])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="muted">Showing up to 20 rows.</div>
    </div>
  )
}

function DropdownWithSearch({ table, column, idx, onSelect, initialValue }) {
  const [input, setInput] = useState(initialValue || '');
  const [options, setOptions] = useState([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const fetchValues = async () => {
      if (table && column) {
        try {
          const res = await fetchUniqueValues({
            table: table,
            column: column,
            search: input,
            idx: idx,
            limit: 1000,
          });
          setOptions(res.values);
        } catch {
          setOptions([]);
        }
      }
    };
    const delayDebounceFn = setTimeout(() => {
      fetchValues();
    }, 300); // Debounce API call

    return () => clearTimeout(delayDebounceFn);
  }, [input, column, table, idx]);

  useEffect(() => {
    setInput(initialValue || '');
  }, [initialValue]);

  const handleSelect = (value) => {
    setInput(value);
    onSelect(value);
    setShow(false);
  };

  return (
    <div style={{ position: 'relative' }}>
      <input
        value={input}
        onChange={e => { setInput(e.target.value); onSelect(e.target.value); setShow(true); }}
        onFocus={() => setShow(true)}
        onBlur={() => setTimeout(() => setShow(false), 150)}
        placeholder="Type or select a value..."
      />
      {show && options.length > 0 && (
        <ul style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          zIndex: 10, // Ensure it's above other elements
          maxHeight: 200,
          overflowY: 'auto',
          border: '1px solid var(--border)',
          borderRadius: '10px', // Matches the input field
          background: 'white',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)', // Optional shadow for better separation
          listStyle: 'none',
          margin: '4px 0 0 0', // Small margin to separate from input
          padding: '4px 0'
        }}>
          {options.map(opt => (
            <li key={opt} style={{ padding: '8px 10px', cursor: 'pointer' }} onMouseDown={() => handleSelect(opt)}>
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
// Example usage in renderControls (for FILTER):
// <DropdownWithSearch table={cell.params?.table} column={cell.params?.column} idx={index} onSelect={val => updateParam('value', val)} />