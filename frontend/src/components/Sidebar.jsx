import React, { useEffect, useState } from 'react'

// Helper function to store the state of sidebar
const getInitialSidebarState = () => {
  try {
    const savedState = localStorage.getItem('sidebar_is_open');
    return savedState !== null ? JSON.parse(savedState) : true;
  } catch (error) {
    console.error("Error reading sidebar state from localStorage", error);
    return true;
  }
};

export default function Sidebar() {
  const [open, setOpen] = useState(getInitialSidebarState());

  useEffect(() => {
    try {
      localStorage.setItem('sidebar_is_open', JSON.stringify(open));
    } catch (error) {
      console.error("Error saving sidebar state to localStorage", error);
    }
  }, [open]);

  return (
    <div className={`sidebar ${open ? 'open' : 'collapsed'}`}>
      <button className="toggle-btn" onClick={() => setOpen(!open)}>
        {open ? 'hide' : 'Sub-Tasks'}
      </button>
      {open && (
        <div className="sidebar-content">
          <h3>Subtasks</h3>
          <ol>
            <li style={{ marginBottom: '10px' }}>
              <strong>Relation between purpose and Loan features:</strong> How do the average loan amounts and interest rates vary across different loan purposes?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>How employment effects money of borrower:</strong> How do the revolving balance and revolving utilization rate change across different years of employment?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>CreditHistory Vs Interest rates:</strong> Do borrowers with long credit histories receive lower interest rates?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>AnnualIncome Vs Interest rates:</strong> Do borrowers with higher annual incomes receive lower interest rates?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Analyze differences across loan grades:</strong> How do amounts, interest rates vary across grades A to E?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Investigate income, debt, and borrowing behavior:</strong> Do higher-income borrowers always take larger loans, or does debt-to-income ratio play a stronger role?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Do Higher interest rates have high defaults:</strong> What is the distribution of loan statuses for loans with an interest rate greater than 10%?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Relation between dti and living of borrower:</strong> What is the profile of borrowers with a high debt-to-income ratio (DTI), considering their residential state and home ownership?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>LoanStatus vs Home:</strong> How does the loan status vary based on a borrower's home ownership?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Investigate loan grade, income, and current credit lines:</strong> Do higher-loan risk borrowers have lower annual incomes? Does current credit lines role in loan grade?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Examine loan purpose trends:</strong> What are the most common reasons for borrowing, and how do they differ for defaulters vs. fully paid loans?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong> Study joint vs individual applications:</strong> Do joint applications behave differently in terms of loan size, interest rates or debt to income ratio?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>LoanStatus Vs Employment:</strong> How does the loan status vary based on a borrower's years of employment?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Explore credit history length and loan outcomes:</strong> Does having a longer credit history reduce the chance of default?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Patterns in monthly payments among grades:</strong> Are there any noticeable patterns in monthly payments when grouped by the loan grade?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Relation between income verification and delays of loan:</strong> How does the number of derogatory records or delinquencies relate to a borrower's income verification status?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Investigate Home improvement purpose across states:</strong> Among loans for home improvement, which residential states have the highest average loan amounts?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Investigate interest rates and risk trade-offs:</strong> How do interest rates vary across borrower risk factors (credit inquiries, delinquencies and charge offs)?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Loan status over the time:</strong> Can we identify any trends in loan status over time by grouping loans by their application date?
            </li>
            <li style={{ marginBottom: '10px' }}>
              <strong>Borrowers with an annual income above $60k:</strong> What are the characteristics of borrowers with an annual income above $60,000, specifically their home ownership and residential state?
            </li>
          </ol>
        </div>
      )}
    </div>
  )
}
