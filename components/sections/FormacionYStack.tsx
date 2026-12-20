import Education from "@/components/sections/Education";
import Stack from "@/components/sections/Stack";

/*
  Formación y Stack: en escritorio, uno al lado del otro; en celular, uno abajo del otro y cada uno con casi una
  pantalla para él, así un deslizamiento no se lo saltea.
*/
export default function FormacionYStack() {
  return (
    <div className="pt-[8svh] md:grid md:grid-cols-2 md:gap-16 md:px-12 md:pt-32 lg:gap-24 lg:px-20">
      <Education />
      <Stack />
    </div>
  );
}
