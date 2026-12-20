import Education from "@/components/sections/Education";
import Stack from "@/components/sections/Stack";

/* Formación y Stack: en escritorio, uno al lado del otro; en celular, uno abajo del otro, los dos en la misma pantalla. */
export default function FormacionYStack() {
  return (
    <div
      className="max-md:snap-start max-md:snap-always max-md:flex max-md:min-h-svh max-md:flex-col max-md:justify-center max-md:gap-10 max-md:py-8 bajo:gap-6 bajo:py-4 md:grid md:grid-cols-2 md:gap-16 md:px-12 md:pt-32 lg:gap-24 lg:px-20"
    >
      <Education />
      <Stack />
    </div>
  );
}
