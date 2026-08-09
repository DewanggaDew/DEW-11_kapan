import { NewEventForm } from "./new-event-form";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md px-6 py-12">
      <header className="mb-10">
        <p className="text-[10px] uppercase tracking-[0.28em] text-pencil">
          a scheduling sketch — Jakarta / WIB
        </p>
        <div className="mt-4 -rotate-1">
          <h1 className="font-hand text-6xl leading-none">kapan?</h1>
          <span aria-hidden className="rule-sketch mt-2 block w-44 text-ink" />
        </div>
        <p className="mt-5 text-[15px] text-ink-soft">
          Find a time everyone can make.
        </p>
      </header>
      <NewEventForm />
    </main>
  );
}
