# Demo script (about 15 minutes)

Before the demo: `npm run demo:reset`, then `npm run dev`. All accounts and the password are in README.md.
Open the home page and log in once before the audience comes: the first request after a quiet time can take a few seconds, because the database connection (Supabase) starts again.
The server expires the old request when it starts. To show the job by hand: stop the server, run `npm run demo:reset`, then `npm run job:expire` twice (it prints 1, then 0).

| Minute | Who | Show | Say |
|---|---|---|---|
| 0 | Visitor | Home, Cars with a price filter, reload the page | The filters live in the address, so a link can be shared. |
| 2 | Visitor | One car, its report, Print | The public answer holds no purchase price and no plate. |
| 3 | Customer | Sell your car, then My requests | It starts as Pending. The manager is told. |
| 5 | Manager 1 | Sell requests: accept it | The customer has 7 days to arrive. |
| 6 | Staff 1 | Sell requests: record the arrival | Car and request change in one transaction. |
| 7 | Staff 1 | Inspections: start, answer the 24 checks, 4 photos, submit | Submit lists what is missing. |
| 10 | Manager 1 | Review: purchase, price, needs repairs | The car is in Reconditioning and not public. |
| 11 | Manager 1 | Repairs: add two costs, mark complete | The database adds the money. |
| 12 | Visitor | The car is now in the list | |
| 13 | Staff 1, Manager 1 | Car page: edit, no price box, history | Every change has a name and a time. |
| 14 | Manager 1 | Inventory of all branches | Days in stock and the group are calculated, never stored. |
| 15 | Staff 2 | Open a car of branch 1 | The server refuses: another branch. |

## Questions you will be asked

- Where is a role checked? On the server, on every route: `requireRole`, then `assertBranchAccess` in the service.
- Where does a status change? Only in `lib/changeStatus.js`, with the table in `config/transitions.js`.
- What if a step fails halfway? Every multi-step change is one database transaction.
- Why is money text? So JavaScript never rounds it. PostgreSQL adds it.
- Where is the login kept? The access token in memory, the refresh token in an httpOnly cookie.
