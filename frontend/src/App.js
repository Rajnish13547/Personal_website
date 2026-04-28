import { BrowserRouter, Route, Routes } from "react-router-dom";

import "@/App.css";
import { Toaster } from "@/components/ui/sonner";
import Footer from "./components/Footer";
import Layout from "./components/Layout";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";

import AdminLayout from "./admin/AdminLayout";
import BlogManager from "./admin/BlogManager";
import BlogPostEditor from "./admin/BlogPostEditor";
import Dashboard from "./admin/Dashboard";
import EditHobbies from "./admin/EditHobbies";
import EditIntro from "./admin/EditIntro";
import EditProfessional from "./admin/EditProfessional";
import EditTranslations from "./admin/EditTranslations";

import BlogPostPage from "./pages/BlogPostPage";
import Contact from "./pages/Contact";
import DestinationPage from "./pages/DestinationPage";
import Hobbies from "./pages/Hobbies";
import Introduction from "./pages/Introduction";
import Login from "./pages/Login";
import ProfessionalWork from "./pages/ProfessionalWork";
import TravelBlog from "./pages/TravelBlog";

function PublicShell() {
  return (
    <div className="grain min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 relative z-10">
        <Routes>
          <Route path="/" element={<Introduction />} />
          <Route path="/professional" element={<ProfessionalWork />} />
          <Route path="/hobbies" element={<Hobbies />} />
          <Route path="/travel" element={<TravelBlog />} />
          <Route path="/travel/:slug" element={<DestinationPage />} />
          <Route path="/travel/post/:slug" element={<BlogPostPage />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="intro" element={<EditIntro />} />
              <Route path="professional" element={<EditProfessional />} />
              <Route path="hobbies" element={<EditHobbies />} />
              <Route path="blog" element={<BlogManager />} />
              <Route path="blog/post/new" element={<BlogPostEditor />} />
              <Route path="blog/post/:postId" element={<BlogPostEditor />} />
              <Route path="translations" element={<EditTranslations />} />
            </Route>
            <Route path="/*" element={<Layout><PublicShell /></Layout>} />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
