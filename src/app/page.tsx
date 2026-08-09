import { NewEventForm } from "./new-event-form";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-10">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">kapan?</h1>
        <p className="mt-1 opacity-60">Find a time everyone can make.</p>
      </header>
      <NewEventForm />
    </main>
  );
}
