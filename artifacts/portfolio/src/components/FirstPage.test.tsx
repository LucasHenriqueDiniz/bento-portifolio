import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { motion } from "framer-motion";
import { expect, it } from "vitest";
import { FirstPage } from "./FirstPage";

const FadeIn = ({ text }: { text: string }) => (
  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    {text}
  </motion.p>
);

function Page() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <FadeIn text="first" />
      {open && <FadeIn text="later" />}
      <button onClick={() => setOpen(true)}>open</button>
    </>
  );
}

it("does not play the entrance of what the server's HTML already shows, only of what comes later", () => {
  render(<Page />, { wrapper: ({ children }) => <FirstPage fromServer>{children}</FirstPage> });

  expect(screen.getByText("first")).toHaveStyle({ opacity: "1" });
  fireEvent.click(screen.getByRole("button"));
  expect(screen.getByText("later")).toHaveStyle({ opacity: "0" });
});

it("plays every entrance when the page came empty", () => {
  render(<Page />, { wrapper: ({ children }) => <FirstPage fromServer={false}>{children}</FirstPage> });

  expect(screen.getByText("first")).toHaveStyle({ opacity: "0" });
});
