# Pucklytics

Pucklytics is a mobile first adult hockey league platform for teams, players, commissioners, and league communities. It combines team operations, communication, statistics, game information, draft tools, and film workflows in one application.

**Live application:** [rinkratsapp.vercel.app](https://rinkratsapp.vercel.app)

> Pucklytics is under active development. The web deployment demonstrates the current product experience, and the repository also contains a Capacitor iOS shell for future native distribution.

## Current capabilities

- Account sign up and login flows
- Team switching and team specific dashboard experiences
- League feed and bulletin workflows
- Team and player statistics
- Game and player detail pages
- Team chat rooms
- Commissioner controls
- Draft management and player queues
- Film and media views
- Responsive mobile navigation and installable web application metadata
- Capacitor based iOS project structure

## Architecture

The application uses Next.js and React for the web experience, Supabase for application services, and Capacitor to wrap the hosted product in an iOS shell. The interface is structured around team context so users can move between league and team specific information without losing their current workflow.

## Technology

- Next.js 16 and React 19
- TypeScript
- Supabase
- Capacitor for iOS delivery
- Tailwind CSS
- Vercel

## Run locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## iOS development

```bash
npm run cap:sync:ios
npm run cap:open:ios
```

The native shell is configured, but Apple signing, provisioning, device testing, and App Store distribution remain future work.

## Development status

The current deployment is a working portfolio prototype. Ongoing development includes deeper live data integration, expanded commissioner workflows, richer media support, production testing, and native release preparation.

## Author

Designed and developed by [Joseph Slaughter](https://github.com/josephslaughter808) as an independent sports technology project.
