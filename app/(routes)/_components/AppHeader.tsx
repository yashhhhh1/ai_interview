import { UserButton } from "@clerk/nextjs";
import Image from "next/image";

const MenuOption = [
  {
    name: "Dashboard",
    path: "/dashboard",
  },
  {
    name: "Upgrade",
    path: "/dashboard",
  },
  {
    name: "How it works?",
    path: "/dashboard",
  },
];

const AppHeader = () => {
  return (
    <nav className="flex w-full items-center justify-between border-t border-b border-neutral-200 px-4 py-4 dark:border-neutral-800">
      <div className="flex items-center gap-2">
        <Image src={"/logo.svg"} alt="logo" width={40} height={40} />
        <h1 className="text-base font-bold md:text-2xl">AI Mock Interview</h1>
      </div>
          <ul className="flex gap-5">
            {MenuOption.map((option,index)=>(
              <li key={index} className=" text-lg hover:scale-105 transition-all cursor-pointer">{option.name}</li>

            ))}
          </ul>
      <div>
        <UserButton />
      </div>
    </nav>
  );
};

export default AppHeader;
