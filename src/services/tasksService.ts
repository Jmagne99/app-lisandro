export interface GoogleTask {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
}

export const fetchGoogleTasks = async (accessToken: string): Promise<GoogleTask[]> => {
  try {
    // First, get all task lists
    const listsRes = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    
    if (!listsRes.ok) {
      const error = await listsRes.json();
      throw new Error(error.error?.message || 'Failed to fetch task lists');
    }
    
    const listsData = await listsRes.json();
    const lists = listsData.items || [];
    
    if (lists.length === 0) return [];

    // Fetch tasks from all lists in parallel
    const tasksPromises = lists.map(async (list: { id: string }) => {
      const tasksRes = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${list.id}/tasks`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!tasksRes.ok) return [];
      const data = await tasksRes.json();
      return data.items || [];
    });

    const tasksResults = await Promise.all(tasksPromises);
    // Flatten and return all tasks
    return tasksResults.flat();
  } catch (error) {
    console.error('Error fetching Google Tasks:', error);
    return [];
  }
};

export const updateGoogleTask = async (accessToken: string, listId: string, taskId: string, task: Partial<GoogleTask>): Promise<GoogleTask> => {
  const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks/${taskId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(task),
  });
  
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error?.message || 'Failed to update task');
  }
  
  return await res.json();
};

export const createGoogleTask = async (accessToken: string, listId: string, task: { title: string, notes?: string, due?: string }): Promise<GoogleTask> => {
  const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(task),
  });
  
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error?.message || 'Failed to create task');
  }
  
  return await res.json();
};
