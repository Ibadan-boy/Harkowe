import AllEditor from "./components/AllEditor";
import AllWritings from "./components/AllWritings";
import AnimatedLanding from "./components/AnimatedLandingPage";
import Login from "./components/Login";
import SignUp from "./components/SignUp";
import OnBoarding from "./components/OnBoarding";
import { createBrowserRouter, RouterProvider } from "react-router-dom";


const route = createBrowserRouter([
    {
      index: true, element: <AnimatedLanding/>
    },
    {
      path: 'signin', element: <Login/>
    },
    {
      path: 'signup', element: <SignUp/>
    },
    {
      path: 'onboarding', element: <OnBoarding/>
    },
    {
      path: 'editor/:id', element: <AllEditor/>
    },
    {
      path: 'allwritings', element: <AllWritings/>
    },
    {
    path: 'allwritings/editor/:id',
    element: <AllEditor />
    },
])

export default function App() {
  
  return (
    <>
      <RouterProvider router={route}/>
    </>
  );
}
