export type Category = 'Personal' | 'Work' | 'School' | 'Others'; // Defines a 'Category' type, which can only be one of these specific string values.

export interface Event { // Defines the structure for an 'Event' object.
  id?: number;            // Optional unique identifier for the event (assigned by the database).
  title: string;          // The event's title (required).
  description?: string;   // Optional detailed description of the event.
  date: string;           // The date of the event, expected in 'YYYY-MM-DD' format.
  category: Category;     // The category of the event, must be one of the predefined 'Category' types.
  createdAt: string;      // The timestamp when the event was created, in ISO string format.
}

export interface Quote { // Defines the structure for a 'Quote' object.
  content: string;        // The text content of the quote.
  author: string;         // The author of the quote.
}

export type DrawerParamList = { // Defines the parameters for screens accessible via the app's navigation drawer.
  Home: undefined;      // The 'Home' screen, takes no specific parameters.
  Events: undefined;    // The 'Events' screen, takes no specific parameters.
  Quotes: undefined;    // The 'Quotes' screen, takes no specific parameters.
  Settings: undefined;  // The 'Settings' screen, takes no specific parameters.
};

export type RootStackParamList = { // Defines the parameters for screens in the main navigation stack.
  Home: undefined;          // The 'Home' screen, takes no specific parameters.
  EventList: undefined;     // The 'EventList' screen, takes no specific parameters.
  EventDetail: { event?: Event }; // The 'EventDetail' screen, optionally takes an 'Event' object (for editing).
  Settings: undefined;      // The 'Settings' screen, takes no specific parameters.
  AllEvents: undefined;     // The 'AllEvents' screen (often part of a nested navigator), takes no specific parameters.
  UpcomingEvents: undefined; // The 'UpcomingEvents' screen (often part of a nested navigator), takes no specific parameters.
  PastEvents: undefined;    // The 'PastEvents' screen (often part of a nested navigator), takes no specific parameters.
};