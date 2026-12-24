# Dubai Budget Planner

A free, browser-only calculator for the up-front and monthly costs of moving to Dubai.

[Open the planner](https://gruz0.github.io/dubai-budget-planner/) · [Connect with Alexander Kadyrov](https://www.linkedin.com/in/alexanderkadyrov/) · [View the source](https://github.com/gruz0/dubai-budget-planner)

![Dubai Budget Planner showing the rent form next to up-front payments and a monthly budget](public/showcase/budget-overview.jpg)

The screenshots in this README use the built-in “Family of 4” starting point. No real household data is shown.

## Why it exists

The annual rent on a Dubai tenancy contract is only where the accounting starts. Rent is paid with post-dated cheques, so the first payment can be a quarter of the year or all of it. On the same day you also owe a security deposit, broker commission, the DEWA deposit and Ejari registration, and possibly district cooling and gas deposits and a kitchen's worth of appliances.

None of these fees is a secret. The problem is that nobody presents them as one number. I built this planner after three apartment moves in Dubai where the total cash needed in the first month was still higher than we had planned.

It answers two questions:

- How much cash do I need before I get the keys?
- What will a normal month cost afterwards, and what is left of my salary?

## What it supports

- Up-front costs: first rent cheque by cheque count, security deposit, broker commission, Ejari registration, DEWA, district cooling and gas deposits, appliances, moving and relocation services
- Monthly budget: rent, the 5% housing fee, utilities, home internet, transport (car rental with fuel and Salik, or public transport), schooling, food, mobile, gym and custom recurring expenses
- Cash needed in month one, as one figure
- Savings amount, savings rate and rent as a share of a salary entered in AED or USD
- Cheque comparison: the up-front total and the cash needed in month one for 1, 2, 3, 4, 6 and 12 cheques, side by side
- Employer sponsorship, switched on in Preferences: split rent cheques, broker fee, deposits and relocation costs between you and a sponsor
- Yearly calendar that places every rent cheque and one-time cost in the month it falls due
- Refundable deposits with the date and steps to claim each one, and reminders for rent cheques and moving out, dated from the lease start
- **Add to calendar** saves those reminders as a file for Google Calendar, Apple Calendar or Outlook, with dates you can correct and without any amounts
- Four starting points (solo professional, couple, family of four, young family) that can be linked directly with `?template=<id>`
- Printable report, with the yearly calendar, that saves as a PDF from the browser's print dialog
- **Share or save** makes a link that opens a copy of your budget, with your income left out unless you include it
- The whole budget downloads as a file and opens again on another device
- Your budget is kept in the browser between visits, with **Start over** to clear it
- AED or USD display, a light, dark or system theme, and a mobile layout that keeps both totals on screen

### When does the money actually leave the account?

![Yearly calendar with rent cheques, monthly costs, reminders and refundable deposits](public/showcase/yearly-calendar.jpg)

### Can I keep a copy?

![Printable budget report with up-front, monthly and savings totals](public/showcase/pdf-report.jpg)

## Data and privacy

Everything is calculated in the browser. The planner has no backend, no account and no database, and the figures you enter are never sent anywhere. The PDF report is generated locally too.

So that a reload does not wipe your work, the budget is saved in your browser's local storage on your own device. **Start over** deletes it.

A shared link holds the figures themselves, in the part of the address after `#`. Browsers do not send that part to the server, and the planner removes it from the address bar and keeps it out of analytics. Anyone who has the link can read the figures in it, so send it only to people you want to see them. Your income is included only when you tick the box.

The app uses cookie-free Umami analytics on its production host for page visits and two fixed actions. These events carry no budget figures.

## Assumptions

Default fees and price ranges follow published 2026 Dubai rates and are listed in the planner under **Key Assumptions & Sources**. Every default can be overridden. Prices and fees change, and they vary by area and building, so verify the numbers that matter with the provider before you sign.

These are estimates, not financial advice. The project is independent and is not affiliated with any UAE government entity, DEWA, or the Dubai Land Department.

## Run locally

```bash
bun install
bun run dev
```

Open the local address printed by Vite and pick a starting point.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for prerequisites, project scripts, testing, showcase-image generation, and deployment notes.

## About the author

I'm [Alexander Kadyrov](https://alexkadyrov.com/), a founding engineer based in Dubai with 20+ years of shipping software. I take a product from the first user conversation to production, without a manager. This planner is an example of the kind of focused tool I like to ship: one job, real numbers, no sign-up.

**I'm open to founding engineer roles.** I'm looking for an early startup with a problem worth solving, where I own a part of the product end to end. If that's you, [email me](mailto:hi@alexkadyrov.com?subject=Founding%20engineer%20role) or message me on [LinkedIn](https://www.linkedin.com/in/alexanderkadyrov/). In the meantime I take on short projects: [book a call](https://cal.com/alexkadyrov/startups).

I'm also building [Say42](https://say42.com/?utm_source=dubai-budget-planner&utm_medium=readme), which helps you post on social media every day, even when your week gets busy.
