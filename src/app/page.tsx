import { Doodles } from "./doodles";
import { NewEventForm } from "./new-event-form";
import { YourPlans } from "./your-plans";

export default function Home() {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <Doodles />
      <main className="relative mx-auto w-full max-w-md px-6 py-12">
        <header className="mb-10">
          <div className="-rotate-1">
            <h1 className="font-hand text-6xl leading-none">kapan?</h1>
            <span aria-hidden className="rule-sketch mt-2 block w-44 text-ink" />
          </div>
          <p className="mt-5 text-[15px] text-ink-soft">
            Find a time everyone can make.
          </p>
        </header>
        <NewEventForm />
        <YourPlans />
      </main>
    </div>
  );
}
