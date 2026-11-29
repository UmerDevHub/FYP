# Acceptance results

Tick every row by hand, in the browser, on your own laptop, after `npm run demo:reset`. Result is Pass, Fail or Not run.
Accounts are named by the first part of their e-mail (README.md).

## S2

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| AT-01 | Register with valid data | any | Account is created as Customer and logged in | Not run | | | |
| AT-02 | Register with an e-mail that exists | any | Clear message, no second account | Not run | | | |
| AT-03 | Log in with a wrong password, then with an unknown e-mail | any | The same general message both times | Not run | | | |
| AT-04 | Five wrong passwords in a row | any | The account is blocked for a while | Not run | | | |
| AT-05 | Reload the page after login | any | Still logged in | Not run | | | |
| AT-06 | Log out, then try to refresh | any | Refused | Not run | | | |
| AT-07 | Use a reset link twice | any | First works, second is refused | Not run | | | |
| AT-08 | Change password with a wrong old password | any | Refused | Not run | | | |
| AT-09 | Customer opens a staff address | any | Refused | Not run | | | |

## S3

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| AT-10 | Send a sell request with all fields | customer, manager1, staff1 | Status Pending; the branch manager is notified | Not run | | | |
| AT-11 | Send a sell request with a year in the future | customer, manager1, staff1 | Field error, nothing saved | Not run | | | |
| AT-12 | Manager of the branch accepts a request | customer, manager1, staff1 | Accepted; the customer is notified | Not run | | | |
| AT-13 | Manager of another branch tries the same | customer, manager1, staff1 | Refused | Not run | | | |
| AT-14 | Reject without a reason | customer, manager1, staff1 | Refused | Not run | | | |
| AT-15 | Staff record arrival for an accepted request | customer, manager1, staff1 | Vehicle is Received; request is Completed | Not run | | | |
| AT-16 | Record arrival with a registration number already used | customer, manager1, staff1 | Friendly message; nothing saved | Not run | | | |

## S4

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| AT-17 | Start an inspection | staff1 | Vehicle becomes Under inspection | Not run | | | |
| AT-18 | Submit with one item missing | staff1 | The form lists what is missing | Not run | | | |
| AT-19 | Upload a text file renamed to `.jpg` | staff1 | Refused | Not run | | | |
| AT-20 | Submit a complete inspection | staff1 | Submitted; the manager is notified | Not run | | | |

## S5

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| AT-21 | Manager returns it with remarks | manager1, staff1 | Staff see the remarks and can edit again; the history keeps them | Not run | | | |
| AT-22 | Manager approves with a purchase price and a selling price | manager1, staff1 | Vehicle is Ready for sale; acquisition is saved | Not run | | | |
| AT-23 | Sales staff try to change the price | manager1, staff1 | Refused | Not run | | | |
| AT-28 | Delete a listing | manager1, staff1 | It leaves the public list; a history row exists | Not run | | | |
| AT-29 | Open the history of a vehicle | manager1, staff1 | Every status change shows user and time | Not run | | | |
| AT-30 | Approve an inspection and tick "needs repairs" | manager1, staff1 | Vehicle is Reconditioning and is not in the public list | Not run | | | |

## S6

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| AT-31 | Add a repair item with an amount of zero | manager1 | Refused, the rule is shown | Not run | | | |
| AT-32 | Add two repair items | manager1 | The list shows both and the total is their sum | Not run | | | |
| AT-33 | Mark the repair work complete | manager1 | Vehicle is Ready for sale, appears in the public list; the seller is notified | Not run | | | |
| AT-34 | Mark complete when no repair item is saved | manager1 | The system asks to confirm that no work was needed | Not run | | | |

## S7

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| AT-24 | Open the public list | no login | Only Ready for sale cars, each with a cover photo | Not run | | | |
| AT-25 | Filter by make and price range, then reload | no login | The filters are in the address and still applied | Not run | | | |
| AT-26 | Open a car page and look at the answer from the server | no login | No purchase price, commission or manager remarks | Not run | | | |
| AT-27 | Open the inspection report and print it | no login | The approved results show; the print is clean | Not run | | | |

## S8

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| AT-35 | Manager opens the inventory | manager1 | Vehicles of all branches with status and branch | Not run | | | |
| AT-36 | Filter the inventory by branch, status and make | manager1 | Only matching vehicles; a clear message when none match | Not run | | | |
| AT-37 | Check days in stock and ageing group of a car received 45 days ago | manager1 | 45 days, group 31 to 60 | Not run | | | |
| AT-38 | Run the expiry job when a request was accepted more than 7 days ago | manager1 | Request is Expired; the customer is notified in the app and by e-mail | Not run | | | |
| AT-39 | Run the expiry job a second time | manager1 | Nothing changes; no second notification | Not run | | | |
| AT-40 | Record arrival for an expired request | manager1 | Refused with a clear message | Not run | | | |

## S10

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| S10-01 | Filter the cars by body type and city, then reload | no login | The filters are in the address and still applied | Not run | | | |
| S10-02 | Look at the menu after a new notification, then mark all as read | customer | The number shows, then it is gone | Not run | | | |
| S10-03 | Open one sell request | customer | Request number, details and timeline | Not run | | | |
| S10-04 | Choose another cover photo and remove a photo | staff1 | The public list shows the new cover | Not run | | | |
| S10-05 | Change the price of a listed car with a reason | manager1 | The public price changes; the history shows old and new | Not run | | | |
| S10-06 | Open the history of a car of branch 2 from the Inventory | manager1 | Statuses, inspections and prices in time order | Not run | | | |
| S10-07 | Print the staff report of an inspection | staff1 | Plate, inspector, results and photos | Not run | | | |
| S10-08 | Add a sales staff user without a branch, then with one | admin | Refused first, then added | Not run | | | |
| S10-09 | Deactivate a user, then try to log in as that user | admin | The login is refused | Not run | | | |
| S10-10 | Deactivate the only admin | admin | Refused | Not run | | | |
| S10-11 | Deactivate a branch that has cars | admin | Refused | Not run | | | |
| S10-12 | Turn a check off, then start a new inspection | admin, staff1 | The new inspection has 23 checks; old reports keep 24 | Not run | | | |
| S10-13 | Filter the activity log by record and date | admin | Only matching entries, with before and after | Not run | | | |
| S10-14 | Open /staff/users as manager | manager1 | Refused | Not run | | | |

## S11

| ID | Do this | Account | Expected | Result | Date | Who | Note |
|---|---|---|---|---|---|---|---|
| S11-01 | Add a registration book, open it, mark it as checked | staff1 | It opens in a dialog and shows Checked | Not run | | | |
| S11-02 | Add the same type again | staff1 | One document, Not checked again | Not run | | | |
| S11-03 | Open the car page of branch 1 as staff of branch 2 | staff2 | Refused | Not run | | | |
| S11-04 | Select the heart on a car without a login | no login | Asked to log in, then back to the list | Not run | | | |
| S11-05 | Save a car, then let staff delete its listing | customer, staff1 | Saved cars shows Not available | Not run | | | |
| S11-06 | Open the car with repairs | manager1 | Purchase price, repairs and the total cost | Not run | | | |
