# OptiMode: Your Focus

Build OptiMode as a polished, mobile-first MVP prototype for a user-controlled attention and notification layer. Product thesis: people should decide when and how digital services can reach them, rather than being pulled into constant engagement. This is a concept/demo, not a production service; use synthetic local demo data only and do not add authentication, paid APIs, a database, or external integrations.

Design direction: premium calm-tech, confident editorial typography, warm off-white background, near-black text, electric lime accent, restrained borders, generous spacing, responsive layout, excellent mobile UX. Avoid generic SaaS gradients and clutter.

Core experience:
1. Home dashboard titled “Your attention. Your rules.” with a clear current mode and a simple daily attention summary.
2. Three modes users can switch between: Focus (only priority items), Balanced (important notifications grouped into planned check-ins), and Open (all demo notifications allowed). Switching modes updates the interface immediately and shows a concise explanation.
3. A “Delivery rules” screen with editable demo categories (People, Work, Social, Shopping, News), each with a simple selector for Now / Scheduled / Muted, plus priority contacts and quiet hours.
4. An “Attention inbox” that groups sample notifications into a single digest with sender/category, time, and a short message. Users can mark items handled, snooze, or mute a category. Make these interactions functional with React state and localStorage where suitable.
5. A “Daily reflection” card showing illustrative, clearly labelled demo statistics (not real tracking), such as interruptions avoided and scheduled check-ins.
6. A concise “How OptiMode works” section explaining that it sits as a user-controlled policy layer conceptually across apps; do not falsely imply it currently controls OS-level notifications or third-party apps.

Use clear navigation, working controls, empty states, and a demo reset option. Include a small label “Prototype · Demo data” so the user understands the limitations. Build the actual working front-end, not just a static mockup. Ensure no dead buttons, fix responsive and accessibility basics, and keep the implementation straightforward to export to GitHub.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e11c2198-131e-483e-bb0f-bf2d2666f3aa).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
