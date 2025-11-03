"use clinet";

import { UserDetailContext } from "@/context/UserDetailContext";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { createContext, useEffect, useState } from "react";

const Provider = ({ children }: any) => {
  const { user } = useUser();
  const CreateUser = useMutation(api.users.CreateNewUser);
  const [userDetail, setUserDetails] = useState<any>();
  useEffect(() => {
    user && CreateNewUser();
  }, [user]);

  const CreateNewUser = async () => {
    if (user) {
      const result = await CreateUser({
        email: user?.primaryEmailAddress?.emailAddress || "",
        imageUrl: user?.imageUrl || "",
        name: user?.fullName ?? "",
      });
      console.log(result);
      setUserDetails(result)
    }
  };
  return (
    <UserDetailContext.Provider value={{ userDetail, setUserDetails }}>
      <div>{children}</div>
    </UserDetailContext.Provider>
  );
};

export default Provider;



export const useUserDetailContext=()=>{
  return  createContext(UserDetailContext);
}