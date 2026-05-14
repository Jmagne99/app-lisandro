export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  location?: string;
}

export const fetchCalendarEvents = async (accessToken: string): Promise<CalendarEvent[]> => {
  try {
    // 1. Get the list of calendars
    const listRes = await fetch('https://www.googleapis.com/calendar/v3/users/@me/calendarList', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    
    if (!listRes.ok) throw new Error('Failed to fetch calendar list');
    const listData = await listRes.json();
    const calendars = listData.items || [];

    // Fetch from the start of the current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const timeMin = startOfMonth.toISOString();

    // 2. Fetch events from all calendars in parallel
    const eventsPromises = calendars.map(async (cal: { id: string }) => {
      // Use encodeURIComponent for calendar IDs as they can be emails
      const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events?timeMin=${timeMin}&singleEvents=true&orderBy=startTime`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.items || [];
    });

    const results = await Promise.all(eventsPromises);
    // Flatten and return all events unique by ID
    const allEvents = results.flat();
    const uniqueEvents = Array.from(new Map(allEvents.map(item => [item.id, item])).values());
    
    return uniqueEvents;
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    return [];
  }
};

export const createCalendarEvent = async (accessToken: string, event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> => {
  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });
  
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error?.message || 'Failed to create calendar event');
  }
  
  return await res.json();
};
