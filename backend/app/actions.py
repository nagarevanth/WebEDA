from typing import Dict, Any, Tuple, List
import pandas as pd
import os
import numpy as np

class ActionError(Exception):
    """Custom exception for errors during action execution."""
    pass


class NotebookEngine:
    def __init__(self, data_dir: str):
        self.data_dir = data_dir
        self.stack = []  # stores dict entries
        # self.cell_executed = {}
        self.load_base()

    def load_base(self):
        """Loads the initial Loan and Borrower datasets."""
        file_path_loan = os.path.join(self.data_dir, 'Loan.csv')
        if not os.path.exists(file_path_loan):
            raise FileNotFoundError(f"File {file_path_loan} does not exist")
        loan_df = pd.read_csv(file_path_loan)

        file_path_borrower = os.path.join(self.data_dir, 'Borrower.csv')
        if not os.path.exists(file_path_borrower):
            raise FileNotFoundError(f"File {file_path_borrower} does not exist")
        borrower_df = pd.read_csv(file_path_borrower)

        self.possible_cols = set(loan_df.columns).union(set(borrower_df.columns))
        # print("Possible columns:", self.possible_cols)

        self.stack = [{
            "df1": loan_df,
            "df2": borrower_df,
            "action": "INIT",
            # "params": {},
            # "description": "Initial state",
            # "logs": []
        }]
        return loan_df, borrower_df

    def _apply_filter(self, df: pd.DataFrame, column: str, operator: str, value: Any) -> pd.DataFrame:
        """Applies a filter operation to a DataFrame with dynamic type casting."""
        if column not in df.columns:
            raise ActionError(f"Column '{column}' not found in the table.")
        

        if operator == 'contains':
            return df[df[column].astype(str).str.contains(str(value), na=False)]

        if pd.api.types.is_numeric_dtype(df[column].dtype):
            try:
                num_value = float(value)
            except (ValueError, TypeError):
                raise ActionError(
                    f"Value '{value}' cannot be converted to a number for comparison with column '{column}'."
                )

            op_map = {
                '==': df[column] == num_value, '!=': df[column] != num_value,
                '>': df[column] > num_value,  '<': df[column] < num_value,
                '>=': df[column] >= num_value, '<=': df[column] <= num_value,
                '≥' : df[column] >= num_value, '≤' : df[column] <= num_value,
            }
            if operator not in op_map:
                raise ActionError(f"Unsupported operator '{operator}' for numeric comparison.")
            return df[op_map[operator]]

        else:
            if operator == '==':
                return df[df[column] == value]
            elif operator == '!=':
                return df[df[column] != value]
            else:
                raise ActionError(f"Operator '{operator}' is not supported for non-numeric column '{column}'.")

    def _apply_group_by(self, df: pd.DataFrame, grp_col: str, agg_col: str, agg_func: str) -> pd.DataFrame:
        """Applies a group and aggregate operation to a DataFrame."""
        if grp_col not in df.columns:
            raise ActionError(f"Grouping column '{grp_col}' not found in the table.")
        
        if grp_col == agg_col:
            raise ActionError(f"Using same column for grouping ({grp_col}) and agg ({agg_col})")

        agg_map = {
            "SUM": "sum",
            "AVG": "mean",
            "COUNT": "count",
            "MAX": "max",
            "MIN": "min",
        }

        if agg_col in df.columns and agg_func not in agg_map:
            raise ActionError(f"Unsupported aggregation function: {agg_func}")

        if not agg_col or agg_col == "None":
            return df.groupby(grp_col).size().reset_index(name="count")

        if agg_col not in df.columns:
            raise ActionError(f"Aggregation column '{agg_col}' not found in the table.")

        if not pd.api.types.is_numeric_dtype(df[agg_col]):
            if agg_func != "COUNT":
                raise ActionError(
                    f"Aggregation function '{agg_func}' is not supported for non-numeric column '{agg_col}'. "
                    f"Only COUNT is allowed."
                )
            
        # comment the below if not needed : value counts:
        if agg_func == "COUNT" and agg_col in df.columns:
            return df.groupby([grp_col,agg_col]).size().reset_index(name="count")
        

        return df.groupby(grp_col, as_index=False).agg({agg_col: agg_map[agg_func]})

    def run_cell(self, cells: List[Dict[str, Any]]) -> Tuple[pd.DataFrame, pd.DataFrame, List[str]]:
        logs: List[str] = []
        cell = cells[0]
        action = cell.get('action')
        params = cell.get('params', {})
        idx = cell.get('idx')
        description = cell.get('description', '')
        subtask = cell.get('subtask', '')

        if idx > len(self.stack) - 1:
            print("Index out of bounds, resetting to last valid index")
            idx = len(self.stack) - 1

        print(f"Stack length: {len(self.stack)}")

        df1, df2 = self.stack[idx]['df1'], self.stack[idx]['df2']

        def _check_required(keys: List[str]):
            for k in keys:
                if not params.get(k):
                    if k == "op":
                        k = "operation"
                    raise ActionError(f"Cell[{idx+1}] : Missing required parameter '{k}' for action '{action}'.")
                
        def _check_description():
            if not description:
                raise ActionError(f"Cell[{idx+1}] : Action '{action}' requires a description.")

        if not subtask:
            raise ActionError(f"Missing required Subtask in the cell[{idx+1}].")
        
        if not action:
            raise ActionError(f"Missing required Action in the cell[{idx+1}].")

        if action == "JOIN":
            _check_required(["table1", "table2"])
            if params.get("table1") == params.get("table2"):
                raise ActionError(f"Cell[{idx+1}] : Cannot join a table with itself.")
            
            if( params.get("table1") == "Loan"):
                if "memberId" not in df1.columns:
                    raise ActionError(f"Cell[{idx+1}] : Column 'memberId' not found in Loan table for JOIN operation.")
                if "memberId" not in df2.columns:
                    raise ActionError(f"Cell[{idx+1}] : Column 'memberId' not found in Borrower table for JOIN operation.")
                common_columns = set(df1.columns).intersection(set(df2.columns)) - {"memberId"}
                if common_columns:
                    raise ActionError(f"Cell[{idx+1}] : Cannot join tables as they are already joined")
                df1 = pd.merge(df1, df2, how="inner", on="memberId")
            else:
                if "memberId" not in df2.columns:
                    raise ActionError(f"Cell[{idx+1}] : Column 'memberId' not found in Loan table for JOIN operation.")
                if "memberId" not in df1.columns:
                    raise ActionError(f"Cell[{idx+1}] : Column 'memberId' not found in Borrower table for JOIN operation.")
                common_columns = set(df1.columns).intersection(set(df2.columns)) - {"memberId"}
                if common_columns:
                    raise ActionError(f"Cell[{idx+1}] : Cannot join tables as they are already joined")
                df2 = pd.merge(df2, df1, how="inner", on="memberId")

            _check_description()
                
            logs.append(f"[Cell {idx+1}] = Subtask: {subtask}")
            logs.append(f"[Cell {idx+1}] = Description: {description}")
            logs.append(
                f"[Cell {idx+1}] = Action:{action}, Table1:{params.get('table1')}, Table2:{params.get('table2')}, "
                f"-> rows1={len(df1)} rows2={len(df2)}"
            )
            logs.append(
                f"[Cell {idx+1}] = [{action}, {params.get('table1')}, {params.get('table2')}, {0}, {0}, {0}, {0}, {0}]"
            )

        elif action == "FILTER":
            _check_required(["table", "column", "op", "value"])
            table_name = params.get("table")
            target_df = df1 if table_name == "Loan" else df2

            try:
                result_df = self._apply_filter(
                    df=target_df,
                    column=params.get("column"),
                    operator=params.get("op"),
                    value=params.get("value"),
                )
            except ActionError as e:
                raise ActionError(f"Cell[{idx+1}] : {str(e)}")

            if table_name == "Loan":
                df1 = result_df
            else:
                df2 = result_df

            _check_description()

            logs.append(f"[Cell {idx+1}] = Subtask: {subtask}")
            logs.append(f"[Cell {idx+1}] = Description: {description}")
            logs.append(
                f"[Cell {idx+1}] = Action:{action}, Table:{table_name}, "
                f"filter_column:{params.get('column')}, operator:{params.get('op')}, value:{params.get('value')} "
                f"-> rows1={len(df1)} rows2={len(df2)}"
            )
            logs.append(
                f"[Cell {idx+1}] = [{action}, {params.get('table1')}, {0}, {params.get('column')}, {params.get('op')}, {params.get('value')}, {0}, {0}]"
            )

        elif action == "GROUP":
            _check_required(["table", "grp_column"])
            table_name = params.get("table")
            target_df = df1 if table_name == "Loan" else df2

            try:
                result_df = self._apply_group_by(
                    df=target_df,
                    grp_col=params.get("grp_column"),
                    agg_col=params.get("agg_column"),
                    agg_func=params.get("agg_func"),
                )
            except ActionError as e:
                raise ActionError(f"Cell[{idx+1}] : {str(e)}")

            if table_name == "Loan":
                df1 = result_df
            else:
                df2 = result_df

            _check_description()
            
            logs.append(f"[Cell {idx+1}] = Subtask: {subtask}")
            logs.append(f"[Cell {idx+1}] = Description: {description}")
            logs.append(
                f"[Cell {idx+1}] = Action:{action}, Table:{table_name}, "
                f"group_col:{params.get('grp_column')}, agg_col:{params.get('agg_column')}, agg_func:{params.get('agg_func')} "
                f"-> rows1={len(df1)} rows2={len(df2)}"
            )
            logs.append(
                f"[Cell {idx+1}] = [{action}, {table_name}, {0}, {params.get('grp_column')}, {0}, {0}, {params.get('agg_column')}, {params.get('agg_func')}]"
            )

        elif action == "BACK":
            dynamic_stack = []
            for entry in self.stack[:idx+1]:
                if entry["action"] == "BACK":
                    if dynamic_stack:
                        dynamic_stack.pop()
                else:
                    dynamic_stack.append((entry["df1"], entry["df2"]))

            dynamic_stack.pop()
            if not dynamic_stack:
                raise ActionError("No previous state to go back to.")

            df1, df2 = dynamic_stack[-1]

            _check_description()
            
            logs.append(f"[Cell {idx+1}] = Subtask: {subtask}")
            logs.append(f"[Cell {idx+1}] = Description: {description}")
            logs.append(
                f"[Cell {idx+1}] = Action:{action} -> rows1={len(df1)} rows2={len(df2)}"
            )
            logs.append(
                f"[Cell {idx+1}] = [{action}, {0}, {0}, {0}, {0}, {0}, {0}, {0}]"
            )

        elif action == "STOP":
            _check_description()
            
            logs.append(f"[Cell {idx+1}] = Subtask: {subtask}")
            logs.append(f"[Cell {idx+1}] = Description: {description}")
            logs.append(f"[Cell {idx+1}] = Action:{action}")
            logs.append(
                f"[Cell {idx+1}] = [{action}, {0}, {0}, {0}, {0}, {0}, {0}, {0}]"
            )

        else:
            raise ActionError(f"Unknown action: {action}")

        df1 = df1.replace([np.inf, -np.inf], np.nan).where(pd.notna(df1), None)
        df2 = df2.replace([np.inf, -np.inf], np.nan).where(pd.notna(df2), None)

        stack_entry = {
            "df1": df1,
            "df2": df2,
            "action": action,
            # "params": params,
            # "description": description,
            # "logs": logs
        }

        if idx + 1 == len(self.stack):
            self.stack.append(stack_entry)
        else:
            self.stack[idx + 1] = stack_entry

        # self.cell_executed[idx] = 1
        return df1, df1.shape, df2, df2.shape, logs

    def remove_cell(self, idx: int):
        if idx >= len(self.stack):
            raise ActionError("State index is out of bounds.")
        self.stack.pop(idx+1)

    def run_pipeline(self, cells: List[Dict[str, Any]]):
        complete_logs = []
        for cell in cells:
            df1, _, df2, _, logs = self.run_cell([cell])
            complete_logs.extend(logs)
            if cell.get('action') == "STOP":
                break
        return complete_logs

    def columns_after(self, cells) -> List[Dict[str, str]]:
        df, _ = self.run_pipeline(cells or [])
        return list(df.columns)

    def table_columns(self, table: str, idx: int) -> List[str]:
        if idx >= len(self.stack):
            raise ActionError("State index is out of bounds.")
        df1, df2 = self.stack[idx]['df1'], self.stack[idx]['df2']
        print("DataFrame 1 columns:", df1.columns)
        target_df = None
        if table == 'Loan':
            target_df = df1
        elif table == 'Borrower':
            target_df = df2
        else:
            raise ActionError(f"Unknown table: {table}")

        common_cols = set(target_df.columns) & self.possible_cols

        return [
            {"name": col, "type": str(target_df[col].dtype)}
            for col in common_cols
        ]

    def unique_values(self, table: str, column: str, idx: int) -> List[Any]:
        if idx >= len(self.stack):
            raise ActionError("State index is out of bounds.")
        df1, df2 = self.stack[idx]['df1'], self.stack[idx]['df2']
        target_df = df1 if table == 'Loan' else df2 if table == 'Borrower' else None
        if target_df is None:
            raise ActionError(f"Unknown table: {table}")
        if column not in target_df.columns:
            raise ActionError(f"Column '{column}' not found in table '{table}'")
        return target_df[column].dropna().unique().tolist()

    def unique_column_values(self, table: str, column: str, search: str = "", idx: int = -1, limit: int = None) -> List[Any]:
        if idx == -1:
            idx = len(self.stack) - 1
        if idx >= len(self.stack):
            raise ActionError("State index is out of bounds.")
        df1, df2 = self.stack[idx]['df1'], self.stack[idx]['df2']
        df = df1 if table == 'Loan' else df2
        if column not in df.columns:
            raise ActionError(f"Column '{column}' not found in table '{table}'.")
        values = df[column].dropna().astype(str)
        if search:
            values = values[values.str.contains(search, case=False, na=False)]
        unique_values = values.unique().tolist()
        if limit is not None:
            return unique_values[:limit]
        return unique_values
