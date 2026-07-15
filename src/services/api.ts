const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api";


export async function getMenuItems() {
  const res = await fetch(`${API_URL}/menu`);

  if (!res.ok) {
    throw new Error("Failed to fetch menu");
  }

const data = await res.json();
return data.data;
}

export async function getMenuItemById(id: string) {
  const res = await fetch(`${API_URL}/menu/${id}`);

  if (!res.ok) {
    throw new Error("Failed to fetch menu item");
  }

  return res.json();
}



export async function voteMenuItem(
  id: string,
  vote: "available" | "unavailable"
) {
  const res = await fetch(`${API_URL}/menu/${id}/vote`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ vote }),
  });

  if (!res.ok) {
    throw new Error("Vote failed");
  }

  return res.json();
}


export async function createMenuItem(payload: any) {
  const res = await fetch(`${API_URL}/menu/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Failed to create menu item");
  }

  return res.json();
}



export async function updateMenuItem(id: string, payload: any) {
  const res = await fetch(`${API_URL}/menu/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error("Failed to update menu item");
  }

  return res.json();
}


export async function deleteMenuItem(id: string) {
  const res = await fetch(`${API_URL}/menu/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error("Failed to delete menu item");
  }

  return res.json();
}