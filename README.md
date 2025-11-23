# ActionChat

Turn AI conversations into actionable plans, tasks, and schedules.

## Features

- **AI Chat Interface**: Chat with Google's Gemini AI for free
- **Smart Action Detection**: Automatically detects schedules, plans, checklists, and code snippets
- **Save & Organize**: Save important responses into projects
- **Project Management**: Organize your saved items into projects
- **Beautiful UI**: Modern, responsive design with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 15 with App Router, React, TypeScript, Tailwind CSS
- **AI**: Google Gemini 1.5 Flash (FREE tier)
- **Database**: SQLite with Prisma ORM
- **Hosting**: Vercel (free tier)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Get your free Gemini API key from: https://aistudio.google.com/app/apikey

Then update `.env.local`:

```env
GEMINI_API_KEY=your_actual_api_key_here
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

### 3. Set up the database

```bash
npx prisma generate
npx prisma db push
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## How It Works

1. **Chat with AI**: Ask for plans, schedules, task lists, or anything else
2. **Auto-Detection**: The app automatically detects actionable content in AI responses
3. **Save Items**: Click action buttons to save responses as:
   - Schedules (can add to calendar)
   - Plans (save as projects)
   - Checklists (create tasks)
   - Code snippets
4. **Organize**: Create projects to group related items
5. **Access Later**: View all saved items in the sidebar

## Example Prompts

Try these to see the action detection in action:

- "Create a sleep schedule for me to fix my sleep"
- "Give me a 7-day workout routine for beginners"
- "Help me plan my week for maximum productivity"
- "Create a meal prep plan for healthy eating"
- "Give me a step-by-step plan to learn React"

## Costs

**100% Free to run!**

- Google Gemini: Free tier includes 15 requests/min, 1 million tokens/day
- Database: SQLite (local file, no hosting costs)
- Hosting: Vercel free tier
- No credit card required!

## Roadmap

- [ ] Google Calendar integration
- [ ] Task checkboxes with completion tracking
- [ ] Export to Notion, Todoist, etc.
- [ ] Mobile app (React Native)
- [ ] User authentication (currently demo mode)
- [ ] Share projects with others
- [ ] AI chat within saved items to modify plans

## Project Structure

```
action-chat/
├── app/
│   ├── api/
│   │   ├── chat/       # Gemini AI chat endpoint
│   │   ├── items/      # CRUD for saved items
│   │   └── projects/   # CRUD for projects
│   ├── components/
│   │   ├── ChatInterface.tsx    # Main chat UI
│   │   ├── Sidebar.tsx          # Saved items sidebar
│   │   └── SaveItemModal.tsx    # Save item dialog
│   └── page.tsx        # Main page
├── lib/
│   ├── gemini.ts       # Gemini AI integration
│   ├── action-detector.ts  # Smart content detection
│   └── prisma.ts       # Database client
└── prisma/
    └── schema.prisma   # Database schema
```

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Make sure to add your environment variables in Vercel's dashboard!

## Contributing

Contributions are welcome! Feel free to open issues or submit PRs.

## License

MIT
