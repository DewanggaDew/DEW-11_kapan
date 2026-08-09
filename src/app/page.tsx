import { Doodles } from "./doodles";
import { NewEventForm } from "./new-event-form";
import { YourPlans } from "./your-plans";

export default function Home() {
  return (
    <div className="relative min-h-screen w-full">
      <Doodles />
      <main className="relative mx-auto w-full max-w-md px-6 py-8">
        <header className="mb-6">
          <div className="-rotate-1">
            <h1 className="font-hand text-5xl leading-none">kapan?</h1>
            <span aria-hidden className="rule-sketch mt-1.5 block w-36 text-ink" />
          </div>
        </header>
        <NewEventForm />
        <YourPlans />
      </main>
    </div>
  );
}
