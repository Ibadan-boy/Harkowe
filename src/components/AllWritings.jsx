
import { useEffect, useState } from "react";
import { DNA } from "react-loader-spinner";
import { getCsrfToken } from "../services/csrfToken";
import {
  fetchUserWritings,
  createWriting,
  deleteUserWriting,
} from "../services/writingUtils";
import { Link, useNavigate } from "react-router-dom";
import { MoreVertical, Plus } from "lucide-react";


export default function AllWritings() {
  const [writings, setWritings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);

  const navigate = useNavigate();

  // Fetch writings belonging to the authenticated user
  useEffect(() => {
    const loadWritings = async () => {
      try {
        setLoading(true);

        const data = await fetchUserWritings();
        setWritings(data);
      } catch (error) {
        console.error("Error fetching writings:", error);
        setServerError("Could not fetch your writings.");
      } finally {
        setLoading(false);
      }
    };

    loadWritings();
  }, []);

  // Create a new writing
  const onNewWriting = async () => {
    setLoading(true);

    try {
      const newWriting = await createWriting();

      setWritings((prev) => [newWriting, ...prev]);

      navigate(`/allwritings/editor/${newWriting.document_id}`);
    } catch (error) {
      console.error("Error creating new writing:", error);
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete a writing
  const handleDelete = async (documentId) => {
    try {
      await deleteUserWriting(documentId);

      // Remove the deleted writing from frontend state
      setWritings((prev) =>
        prev.filter((writing) => writing.document_id !== documentId)
      );

      setOpenMenuId(null);
    } catch (error) {
      console.error("Error deleting writing:", error);
      setServerError(error.message || "Could not delete writing.");
    }
  };

  // Log out user
  const handleLogout = async () => {
    setLoading(true);

    try {
      const csrfToken = await getCsrfToken();

      const response = await fetch("http://localhost:3000/logout", {
        method: "DELETE",
        credentials: "include",
        headers: {
          "X-CSRF-Token": csrfToken,
        },
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Failed to log out");
      }

      setWritings([]);
      navigate("/onboarding");
    } catch (error) {
      console.error("Error logging out:", error);
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Rename a writing
  

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-emerald-900">
        <DNA
          visible={true}
          height={90}
          width={90}
          ariaLabel="dna-loading"
          wrapperClass="dna-wrapper"
          wrapperStyle={{}}
          dnaColorOne="#48A111"
          dnaColorTwo="#25671E"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-900 text-green-50 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-green-300">
          My Writings
        </h1>

        <div className="flex gap-4">
          <button
            onClick={onNewWriting}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg transition"
          >
            <Plus size={18} />
            New Writing
          </button>

          <button
            onClick={handleLogout}
            className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg transition"
          >
            Log out
          </button>
        </div>
      </div>

      {serverError && (
        <p className="text-red-300 mb-4">{serverError}</p>
      )}

      {writings.length === 0 ? (
        <p className="text-center text-green-400">
          No writings yet. Start creating something!
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {writings.map((writing) => (
            <div
              key={writing.document_id}
              className="relative overflow-visible p-4 bg-emerald-900 rounded-xl shadow-md hover:shadow-lg hover:bg-emerald-800 transition transform hover:-translate-y-1"
            >
              <button
                className="absolute top-3 right-3 p-1 rounded-full hover:bg-emerald-700 transition"
                onClick={() =>
                  setOpenMenuId(
                    openMenuId === writing.document_id
                      ? null
                      : writing.document_id
                  )
                }
              >
                <MoreVertical className="w-5 h-5 text-green-200" />
              </button>

              {openMenuId === writing.document_id && (
                <div className="absolute top-10 right-3 bg-emerald-800 border border-emerald-700 rounded-lg shadow-lg z-10 w-32">
                  <button
                    onClick={() => handleDelete(writing.document_id)}
                    className="block w-full text-left px-4 py-2 hover:bg-emerald-700"
                  >
                    Delete
                  </button>

                  {/* <button
                    onClick={() => handleRename(writing.id)}
                    className="block w-full text-left px-4 py-2 hover:bg-emerald-700"
                  >
                    Rename
                  </button>

                  <button
                    onClick={() => handleShare(writing.id)}
                    className="block w-full text-left px-4 py-2 hover:bg-emerald-700"
                  >
                    Share
                  </button> */}
                </div>
              )}

              <Link to={`/allwritings/editor/${writing.document_id}`}>
                <h2 className="text-xl font-semibold text-green-200 mb-2 truncate">
                  {writing.title || "Untitled"}
                </h2>

                {writing.updated_at && (
                  <p className="text-green-400 text-sm">
                    Updated: {new Date(writing.updated_at).toLocaleDateString()}
                  </p>
                )}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
