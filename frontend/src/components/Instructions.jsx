import React from "react"
import { useNavigate } from "react-router-dom"
import Navbar from "./Navbar"

export default function Instructions() {
  const navigate = useNavigate()

  // --- Style Objects for better readability ---
  const styles = {
    container: {
      fontFamily: 'sans-serif',
      maxWidth: '1300px',
      margin: '40px auto',
      padding: '20px',
      color: '#333',
    },
    header: {
      textAlign: 'center',
      marginBottom: '30px',
      color: '#1a1a1a',
    },
    card: {
      marginBottom: '20px',
      padding: '25px',
      border: '1px solid #e0e0e0',
      borderRadius: '8px',
      backgroundColor: '#f9f9f9',
    },
    cardTitle: {
      marginTop: '0',
      color: '#0056b3',
      borderBottom: '2px solid #e0e0e0',
      paddingBottom: '10px',
    },
    list: {
      lineHeight: '1.6',
    },
    buttonContainer: {
      textAlign: 'center',
      marginTop: '30px',
    },
    primaryButton: {
      background: '#007bff',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
    },
    // --- New table style object ---
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '15px',
      marginBottom: '20px',
    },
    th: {
      backgroundColor: '#f2f2f2',
      border: '1px solid #ddd',
      padding: '12px',
      textAlign: 'left',
    },
    td: {
      border: '1px solid #ddd',
      padding: '12px',
      textAlign: 'left',
    },
  }

  // --- Manually parsed data from column_description.pdf ---
  const loanColumns = [
    { name: 'loanId', type: 'Integer', description: 'Unique Id of the loan' },
    { name: 'memberId', type: 'Integer', description: 'Unique Id of the borrower' },
    { name: 'date', type: 'Date', description: 'Historical data: the loan approval date. Production data: the loan application date. Format: M/D/YYYY' },
    { name: 'purpose', type: 'String', description: 'Purpose of the loan (e.g., debt consolidation)' },
    { name: 'isJointApplication', type: 'Integer', description: 'Flag about the nature of the application (1 = joint, 0 = individual)' },
    { name: 'loanAmount', type: 'Float', description: 'Total amount to be borrowed' },
    { name: 'term', type: 'Integer', description: 'Number of months of payments on the loan (e.g., 36)' },
    { name: 'interestRate', type: 'Float', description: 'Interest rate on the loan (e.g., 7.21)' },
    { name: 'monthlyPayment', type: 'Integer', description: 'Monthly payment owed by the borrower' },
    { name: 'grade', type: 'String', description: 'Loan grade (risk-related). A to E, where A is least risky and E is highest. Each has sub-grades (e.g., A1, A2, A3)' },
    { name: 'loanStatus', type: 'String', description: 'Status of the loan (Label). Values: Current, Default' },
  ];

  const borrowerColumns = [
    { name: 'memberId', type: 'Integer', description: 'Unique Id of the borrower' },
    { name: 'residentialState', type: 'String', description: 'Residential state of the borrower (e.g., MA)' },
    { name: 'yearsEmployment', type: 'String', description: 'Number of years of employment of the borrower (e.g., 10+ years)' },
    { name: 'homeOwnership', type: 'String', description: 'Home ownership status of the borrower. Values: own, rent, mortgage' },
    { name: 'annualIncome', type: 'Float', description: 'Annual income of the borrower' },
    { name: 'incomeVerified', type: 'Integer', description: 'Flag indicating if the income was verified or not' },
    { name: 'dtiRatio', type: 'Float', description: "Debt to income ratio: borrower's total monthly debt payments (excluding mortgage and requested loan) divided by monthly income, expressed as a percentage" },
    { name: 'lengthCreditHistory', type: 'Integer', description: 'Length of the credit history in years' },
    { name: 'numTotalCreditLines', type: 'Integer', description: "Total number of credit lines in the borrower's credit file" },
    { name: 'numOpenCreditLines', type: 'Integer', description: "Number of open credit lines in the borrower's credit file" },
    { name: 'numOpenCreditLines1Year', type: 'Integer', description: 'Number of credit lines opened in the past year' },
    { name: 'revolvingBalance', type: 'Float', description: 'Total credit revolving balance' },
    { name: 'revolvingUtilizationRate', type: 'Float', description: 'Amount of credit the borrower is using relative to all available revolving credit (e.g., 7.30%)' },
    { name: 'numDerogatoryRec', type: 'Integer', description: 'Number of derogatory public records (tax liens, bankruptcies, judgments such as civil lawsuits)' },
    { name: 'numDelinquency2Years', type: 'Integer', description: 'Number of 30+ days past-due delinquency incidences in the past 2 years' },
    { name: 'numChargeoff1year', type: 'Integer', description: 'Number of charge-offs within 1 year' },
    { name: 'numInquiries6Mon', type: 'Integer', description: 'Number of inquiries in past 6 months' },
  ];

  const renderTable = (columns) => (
    <table style={styles.table}>
      <thead>
        <tr>
          <th style={styles.th}>Field</th>
          <th style={styles.th}>Type</th>
          <th style={styles.th}>Description</th>
        </tr>
      </thead>
      <tbody>
        {columns.map((col, index) => (
          <tr key={index}>
            <td style={styles.td}><strong>{col.name}</strong></td>
            <td style={styles.td}>{col.type}</td>
            <td style={styles.td}>{col.description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <>
    <Navbar />
    <div style={styles.container}>
      <h1 style={styles.header}>Instructions</h1>
      
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Objective</h2>
        <p>
          Our objective is to analyse the given dataset using the predefined actions. 
          To kick-start the analysis process, we have given you some tasks that help you to start thinking about the data.
        </p>

        <h2 style={styles.cardTitle}>Dataset Information</h2>
        <p>
          This database is about the Loan Credit risks, which contains information about the current loan of a borrower
and their credit history (information about previous loans of that borrower). This database contains two tables:
        </p>
        <ul style={styles.list}>
          <li><strong>Loan.csv:</strong> This table has the data on the current loan of each borrower, which was approved by a bank.
This contains information about the current loan, like loan amount, interest rate, etc. Columns information of this table was shown below:

      {renderTable(loanColumns)}
</li>
          <li><strong>Borrower.csv:</strong> This table contains information about the credit history of each borrower. Each row
          represents the credit history of a unique applicant. Columns information of this table was shown below:
      {renderTable(borrowerColumns)}
          </li>
        </ul>

        <h2 style={styles.cardTitle}>Procedure</h2>
        <ul style={styles.list}>
          <li>In the Analysis page, we will be giving subtasks. Try to use those subtasks for Analysis. We will encourage defining own subtasks by selecting <b>None</b> in the subtask dropdown and describing task in the description section.</li>
          <li>You can do only Pre-defined atomic actions in each step of analysis. The pre-defined actions are:-</li>
          <ul style={styles.list}>
            <li><strong>FILTER:</strong> Select subset of rows based on conditions.</li>
            <li><strong>GROUP:</strong> Aggregate data (mean, count, etc.).</li>
            <li><strong>JOIN:</strong> Merge Loan and Borrower tables on memberId.</li>
            <li><strong>BACK:</strong> Return to a previous exploration step.</li>
            {/* <li><strong>STOP:</strong> End the current exploration path.</li> */}
          </ul>
          <li>Output of previous step will be the input of current step.</li>
          <li>Since each step will depend on the previous steps, If you Modify/Delete the step we recommend you to run all the below cells again. </li>
          <li>After completing the analysis click the submit button to generate the Log-file which you have to submit in the Google form.</li>
          <li>Complete data analysis will not be possible with only above defined actions but try to extract meaning inferences as much as possible with the given actions.</li>
        </ul> 

        <h2 style={styles.cardTitle}>Action Description</h2>
        <ol style={styles.list}>
  <li>
    <strong>FILTER:</strong>
    <p>For the filter action, we have the following parameters to choose from:</p>
    <ul style={{ paddingLeft: '20px' }}>
      <li>
        <strong>TABLE →</strong> Choose the table (Loan or Borrower) on which you are doing filtering.
      </li>
      <li>
        <strong>COLUMN →</strong> Select the column from the above selected table to apply the filter operation.
      </li>
      <li>
        <strong>OPERATOR →</strong> Choose the operator for filtering. The allowed filter operations are `==`, `!=`, `&lt;`, `&gt;`, `&lt;=`, `&gt;=`, and `contains`.
      </li>
      <li>
        <strong>VALUE →</strong> Specify the value to filter by (e.g., 1, 0, debtconsolidation) depending on the column you choose.
      </li>
    </ul>
  </li>
  <li>
    <strong>GROUP:</strong>
    <p>For the group action, we have the following parameters to choose from:</p>
    <ul style={{ paddingLeft: '20px' }}>
      <li>
        <strong>TABLE →</strong> Choose the table (Loan or Borrower) on which you are doing grouping.
      </li>
      <li>
        <strong>Grouping Column →</strong> Select the column from the above selected table to apply the filter operation.
      </li>
      <li>
        <strong>Aggregation Column →</strong> Choose the column to apply the aggregation function on.
      </li>
      <li>
        <strong>Aggregation Function →</strong> Choose the aggregation function. Allowed functions are
(count, sum, min, max, mean). If the Aggregation Column is  <b>None</b> then <b>Count</b> is taken as the <b>default function</b>

      </li>
    </ul>
  </li>

  <li>
    <strong>JOIN:</strong>
    <p>For the join action, we have the following parameters to choose from:</p>
    <ul style={{ paddingLeft: '20px' }}>
      <li>
        <strong>TABLE1 →</strong> Choose the table (Loan or Borrower) such that the table chosen will be replaced by the <strong>JOINT</strong> table.
      </li>
      <li>
        <strong>TABLE2 →</strong> Choose the table that can be joined wrt the TABLE1 chosen. There will be no change in this table even after performing <strong>JOIN</strong> operation
      </li>
    </ul>
  </li>

  <li>
  <strong>BACK:</strong>
  <p><b>Back Action is equivalent to pop in stack</b></p>
  
  {/* --- Image Added Here --- */}
  <img 
    src="/back.jpg" 
    alt="Diagram showing the BACK action" 
    style={{ 
      maxWidth: '100%',     // Ensures the image is not wider than its container
      marginTop: '10px',   // Adds some space above the image
      borderRadius: '4px',  // Optional: gives the image slightly rounded corners
    }} 
  />
  
</li>
</ol>

        <h2 style={styles.cardTitle}>Important Instructions</h2>
        <ul style={styles.list}>
          <li>Do not use AI tools to generate trajectories.</li>
          <li>Each action should be atomic.</li>
          <li>Avoid repeating the same action except BACK.</li>
          <li>Once you are done click Submit and Download the log-file</li>
          <li>Principal Investigator and research members will check the analysis and provide you the feedback whether the submission is accepted or rejected</li>
        </ul>

      </div>

      <div style={styles.buttonContainer}>
        <button style={styles.primaryButton} onClick={() => navigate("/app")}>
          Go to Analysis Page
        </button>
      </div>
    </div>
    </>
  )
}