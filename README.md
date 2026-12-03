# ClearEMI Pro — Loan Planner

A responsive React loan planning app built with Vite. It provides a clear estimate of monthly EMI, total interest, estimated upfront costs, optional extra-payment scenarios, a monthly repayment schedule, CSV export, and an optional second-offer comparison.

## Run locally

1. Install [Node.js](https://nodejs.org/) (LTS).
2. Extract this project ZIP and open the folder in VS Code.
3. Open a terminal in the project folder and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite (usually `http://localhost:5173`).

For a production build:

```bash
npm run build
npm run preview
```

## Calculation approach

For a reducing-balance loan:

- Monthly rate = annual interest rate / 12 / 100
- Number of monthly instalments = tenure in years × 12
- EMI = `P × r × (1 + r)^n / ((1 + r)^n − 1)`
- At 0% interest, EMI = principal / number of months

The repayment schedule iteratively applies monthly interest and principal repayment, then adjusts the final payment to the remaining balance. This also supports optional extra monthly principal payments.

## Included features

- Loan amount, annual interest rate, and tenure inputs
- Input validation and 0% interest handling
- EMI, interest, repayment total, and estimated upfront charges
- Optional processing fee, other charges, and extra monthly payment
- Extra-payment interest-saving and estimated tenure-reduction scenario
- Optional comparison with a second offer
- Month-by-month amortization schedule
- CSV export of the repayment schedule
- Responsive layout and local-only calculations

## Assumptions and limitations

- The standard estimate assumes a fixed annual rate over the selected tenure.
- Processing fee is modeled as a percentage of principal; other charges are entered as a single amount.
- Extra payments are assumed to reduce principal monthly without prepayment penalties or lender-specific restrictions.
- Floating-rate changes, lender-specific day-count conventions, taxes, insurance rules, and bank-specific rounding may change actual figures.
- This is an educational planning tool, not a lender, financial advisor, or loan approval service. Users should confirm final terms with their lender.

## Suggested manual checks

1. Principal ₹120,000, annual rate 0%, tenure 1 year → EMI should be ₹10,000.
2. Try a normal loan such as ₹1,000,000 at 9% for 5 years.
3. Enter invalid or negative values and confirm the app requests correction.
4. Enable advanced options and check that upfront costs change total outflow.
5. Add an extra monthly payment and observe the schedule/savings estimate.
6. Enable comparison and change Offer B values.
7. Export the schedule and open the CSV in a spreadsheet.
