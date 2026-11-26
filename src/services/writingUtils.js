
import { getCsrfToken } from "./csrfToken";

const API_URL = "http://localhost:3000";

// Reusable API request function
async function writingRequest(url, method = "GET", data = null) {
  const csrfToken = method === "GET" ? null : await getCsrfToken();

  const response = await fetch(`${API_URL}${url}`, {
    method,
    credentials: "include",
    headers: {
      ...(data && { "Content-Type": "application/json" }),
      ...(csrfToken && { "X-CSRF-Token": csrfToken }),
    },
    ...(data && { body: JSON.stringify(data) }),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.errors?.join(", ") ||
      result.message ||
      result.error ||
      "Request failed"
    );
  }

  return result;
}

// Fetch all writings associated with a user
export async function fetchUserWritings() {
  return writingRequest("/fetch_writing");
}

// Delete a user's writing
export async function deleteUserWriting(writingId) {
  return writingRequest(`/delete_writing/${writingId}`, "DELETE");
}

// Create a new writing
export async function createWriting() {
  const result = await writingRequest("/writings", "POST", {
    title: "Untitled",
    content: {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
    status: "draft",
  });

  return result.writing;
}

// Save an existing writing
export async function saveToBackend(writingId, writingData) {
  return writingRequest(`/writings/${writingId}`, "PATCH", {
    writingData,
  });
}
