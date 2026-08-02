import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import SideNav from "./components/SideNav";
import ProtectedRoute from "./components/ProtectedRoute";
import ThemeToggle from "./components/ThemeToggle";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import NewsFeed from "./pages/NewsFeed";
import NewsCreate from "./pages/NewsCreate";
import NewsCreateAd from "./pages/NewsCreateAd";
import NewsManage from "./pages/NewsManage";
import NewsComments from "./pages/NewsComments";

import PersonalPostFeed from "./pages/PersonalPostFeed";
import PersonalPostDetails from "./pages/PersonalPostDetails";
import PersonalPostCreate from "./pages/PersonalPostCreate";

import ProfileIndex from "./pages/ProfileIndex";
import ProfileCreate from "./pages/ProfileCreate";
import ProfileDetails from "./pages/ProfileDetails";
import ProfileEdit from "./pages/ProfileEdit";
import ProfileRewards from "./pages/ProfileRewards";
import ProfileMine from "./pages/ProfileMine";

import Friends from "./pages/Friends";
import MatchesIndex from "./pages/MatchesIndex";
import MatchDetails from "./pages/MatchDetails";
import MatchCreate from "./pages/MatchCreate";
import Notifications from "./pages/Notifications";

import SearchPosts from "./pages/SearchPosts";

import UsersIndex from "./pages/UsersIndex";
import UserDetails from "./pages/UserDetails";
import UserEdit from "./pages/UserEdit";
import FindByEmail from "./pages/FindByEmail";
import AdminDashboard from "./pages/AdminDashboard";
import ModeratorDashboard from "./pages/ModeratorDashboard";

import ConversationsIndex from "./pages/ConversationsIndex";
import ConversationCreate from "./pages/ConversationCreate";
import ConversationDetails from "./pages/ConversationDetails";

function P({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

// Login/SignUp/password-reset are standalone landing pages - full-bleed,
// no top navbar/container/bottom-nav chrome.
const STANDALONE_PATHS = ["/login", "/signup", "/forgot-password", "/reset-password"];

export default function App() {
  const location = useLocation();
  const { user } = useAuth();
  const standalone = STANDALONE_PATHS.some((p) => location.pathname.startsWith(p));

  // The app's starting page is the static login/signup screen, not the feed.
  // Resolve this before any nav chrome (Navbar/BottomNav/SideNav) is chosen,
  // so there's no flash of app chrome before the redirect happens.
  if (location.pathname === "/") {
    return <Navigate to={user ? "/news" : "/login"} replace />;
  }

  if (standalone) {
    return (
      <>
        <ThemeToggle className="theme-toggle-standalone" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container app-body">
        <Routes>
          <Route path="/news" element={<NewsFeed />} />
          <Route path="/news/create" element={<P><NewsCreate /></P>} />
          <Route path="/news/create-ad" element={<P><NewsCreateAd /></P>} />
          <Route path="/news/manage" element={<P><NewsManage /></P>} />
          <Route path="/news/comments/:postId" element={<P><NewsComments /></P>} />

          <Route path="/personal-posts" element={<P><PersonalPostFeed /></P>} />
          <Route path="/personal-posts/create" element={<P><PersonalPostCreate /></P>} />
          <Route path="/personal-posts/:id" element={<P><PersonalPostDetails /></P>} />

          <Route path="/profiles" element={<ProfileIndex />} />
          <Route path="/profile/create" element={<P><ProfileCreate /></P>} />
          <Route path="/profile/mine" element={<P><ProfileMine /></P>} />
          <Route path="/profile/:id" element={<ProfileDetails />} />
          <Route path="/profile/:id/edit" element={<P><ProfileEdit /></P>} />
          <Route path="/profile/:id/rewards" element={<P><ProfileRewards /></P>} />

          <Route path="/friends" element={<P><Friends /></P>} />
          <Route path="/matches" element={<P><MatchesIndex /></P>} />
          <Route path="/matches/create" element={<P><MatchCreate /></P>} />
          <Route path="/matches/:id" element={<P><MatchDetails /></P>} />
          <Route path="/notifications" element={<P><Notifications /></P>} />

          <Route path="/discover/posts" element={<P><SearchPosts /></P>} />

          <Route path="/users" element={<P><UsersIndex /></P>} />
          <Route path="/users/find" element={<P><FindByEmail /></P>} />
          <Route path="/users/:id" element={<P><UserDetails /></P>} />
          <Route path="/users/:id/edit" element={<P><UserEdit /></P>} />
          <Route path="/admin" element={<P><AdminDashboard /></P>} />
          <Route path="/moderator" element={<P><ModeratorDashboard /></P>} />

          <Route path="/conversations" element={<P><ConversationsIndex /></P>} />
          <Route path="/conversations/create" element={<P><ConversationCreate /></P>} />
          <Route path="/conversations/:id" element={<P><ConversationDetails /></P>} />
        </Routes>
      </div>
      <BottomNav />
      <SideNav />
    </>
  );
}
