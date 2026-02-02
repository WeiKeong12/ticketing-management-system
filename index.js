/**
 * index.js
 * This is your main app entry point
 */

// Set up express, body-parser, and EJS
const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const bodyParser = require("body-parser");
const sqlite3 = require('sqlite3').verbose();

// Set EJS as the view engine
app.set('view engine', 'ejs'); // Add this line to set EJS as the view engine

// Make Express serve the file outside of the 'public' folder
app.use('/js', express.static(path.join(__dirname, 'path_to_index.js_directory')));

// Middleware setup
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json()); // Add JSON parsing middleware
app.set('view engine', 'ejs'); // Set the app to use EJS for rendering
app.use(express.static(path.join(__dirname, 'public'))); // Set location of static files

// Set up SQLite
global.db = new sqlite3.Database('./database.db', function(err) {
    if (err) {
        console.error(err);
        process.exit(1); // Bail out if we can't connect to the DB
    } else {
        console.log("Database connected");
        global.db.run("PRAGMA foreign_keys=ON"); // Enable foreign key constraints
    }
});

// Serve the home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'home.html'));
});

app.get('/organiser', (req, res) => {
    const settingsQuery = `SELECT site_name, site_description FROM site_settings ORDER BY id DESC LIMIT 1`;
    const eventsQuery = `SELECT * FROM events`; // Assuming your events are stored in an 'events' table

    // Fetch both site settings and events
    global.db.all(eventsQuery, (err, events) => {
        if (err) {
            console.error("Error fetching events:", err.message);
            return res.status(500).send("Error retrieving events.");
        }

        global.db.get(settingsQuery, (err, siteSettings) => {
            if (err) {
                console.error("Error fetching site settings:", err.message);
                return res.status(500).send("Error retrieving site settings.");
            }

            res.render('organiser', {
                site_name: siteSettings ? siteSettings.site_name : 'Default Site Name',
                site_description: siteSettings ? siteSettings.site_description : 'Default Description',
                events: events, // Pass the events array to the template
            });
        });
    });
});


/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Serve the site-setting page
app.get('/site-settings', (req, res) => {
    const query = `SELECT site_name, site_description FROM site_settings ORDER BY id DESC LIMIT 1`;
  
    global.db.get(query, (err, row) => {
      if (err) {
        console.error("Error fetching site settings:", err.message);
        return res.status(500).send("Error retrieving site settings.");
      }
      res.json(row || { site_name: "Default Site Name", site_description: "Default description." });
    });
  });

// This is where you handle the form submission from the frontend
app.post('/update-settings', (req, res) => {
    const { site_name, site_description } = req.body;
  
    // Ensure that site_name and site_description are being passed correctly
    if (!site_name || !site_description) {
      return res.status(400).send('Both site name and description are required');
    }
  
    const query = `INSERT INTO site_settings (site_name, site_description) VALUES (?, ?)`;
  
    global.db.run(query, [site_name, site_description], function (err) {
      if (err) {
        console.error('Error inserting site settings:', err.message);
        return res.status(500).send('Error saving site settings.');
      }
  
      // After saving, redirect back to the organiser page or show a success message
      res.redirect('/organiser');
    });
});


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Serve the create event page
app.get('/create-event', (req, res) => {
    res.render('create-event'); // Render the page with the event creation form
});



// Handle event deletion (POST)
app.post('/delete-event/:id', (req, res) => {
    const { id } = req.params;

    const query = `DELETE FROM events WHERE id = ?`;
    db.run(query, [id], function (err) {
        if (err) {
            console.error("Error deleting event:", err.message);
            return res.status(500).send("Error deleting event.");
        }
        res.redirect('/organiser'); // Redirect back to organiser page
    });
});

app.get('/create-event', (req, res) => {
    db.all('SELECT * FROM events', (err, rows) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error retrieving events');
        } else {
            res.render('create-event', { events: rows });
        }
    });
});

app.get('/organiser', (req, res) => {
    const settingsQuery = `SELECT site_name, site_description FROM site_settings ORDER BY id DESC LIMIT 1`;
    const eventsQuery = `SELECT * FROM events`;

    global.db.all(eventsQuery, (err, events) => {
        if (err) {
            console.error("Error fetching events:", err.message);
            return res.status(500).send("Error retrieving events.");
        }

        global.db.get(settingsQuery, (err, siteSettings) => {
            if (err) {
                console.error("Error fetching site settings:", err.message);
                return res.status(500).send("Error retrieving site settings.");
            }

            res.render('organiser', {
                site_name: siteSettings ? siteSettings.site_name : 'Default Site Name',
                site_description: siteSettings ? siteSettings.site_description : 'Default Description',
                events: events // Pass events to the template
            });
        });
    });
});

//editting of events
// Route to display the Edit Event page with current event details
app.get('/edit-event/:id', (req, res) => {
    const { id } = req.params;

    const query = `SELECT * FROM events WHERE id = ?`;

    db.get(query, [id], (err, event) => {
        if (err) {
            console.error("Error fetching event:", err.message);
            return res.status(500).send("Error retrieving event.");
        }

        if (!event) {
            return res.status(404).send("Event not found.");
        }

        res.render('edit-event', {
            event: event // Pass the event data to the template
        });
    });
});

// Route to handle updating an event
app.post('/edit-event/:id', (req, res) => {
    const { id } = req.params;
    const { event_name, event_description, event_date, tickets_available, ticket_price } = req.body;

    // Ensure the values are valid
    const ticketsAvailable = parseInt(tickets_available, 10);
    const ticketPrice = parseFloat(ticket_price);

    // Validate form fields
    if (!event_name || !event_description || !event_date || isNaN(ticketsAvailable) || isNaN(ticketPrice)) {
        return res.status(400).send("All fields are required and must have valid values.");
    }

    const query = `
        UPDATE events 
        SET event_name = ?, event_description = ?, event_date = ?, tickets_available = ?, tickets_price = ?
        WHERE id = ?
    `;

    db.run(query, [event_name, event_description, event_date, ticketsAvailable, ticketPrice, id], function (err) {
        if (err) {
            console.error("Error updating event:", err.message);
            return res.status(500).send("Error updating event.");
        }

        res.redirect('/organiser'); // Redirect to the organiser page
    });
});

// // Handle the event creation (POST)
app.post('/create-event', (req, res) => {
    const { event_name, event_description, event_date, tickets_available, ticket_price } = req.body;

    // Ensure the tickets_available is parsed as an integer
    const ticketsAvailable = parseInt(tickets_available, 10);
    // Ensure the ticket_price is parsed as a float
    const ticketPrice = parseFloat(ticket_price);

    // Validate form fields
    if (!event_name || !event_description || !event_date || isNaN(ticketsAvailable) || isNaN(ticketPrice)) {
        return res.status(400).send("All fields are required and must have valid values.");
    }

    const query = `INSERT INTO events (event_name, event_description, event_date, tickets_available, tickets_price) 
                   VALUES (?, ?, ?, ?, ?)`;

    db.run(query, [event_name, event_description, event_date, ticketsAvailable, ticketPrice], function (err) {
        if (err) {
            console.error("Error inserting event:", err.message);
            return res.status(500).send("Error creating event.");
        }
        res.redirect('/organiser'); // Redirect to the organiser page to see the updated events
    });
});


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Route to publish an event
app.post('/publish-event/:id', (req, res) => {
    const { id } = req.params;
    const publishDate = new Date().toISOString(); // Current date and time

    const query = `UPDATE events SET is_published = 1, publish_date = ? WHERE id = ?`;

    global.db.run(query, [publishDate, id], function (err) {
        if (err) {
            console.error("Error publishing event:", err.message);
            return res.status(500).send("Error publishing event.");
        }

        res.redirect('/organiser'); // Redirect to organiser page to see the updated list
    });
});


// Route to delete a published event
app.post('/delete-published-event/:id', (req, res) => {
    const { id } = req.params;

    const query = `DELETE FROM events WHERE id = ? AND is_published = 1`; // Only delete if the event is published

    global.db.run(query, [id], function (err) {
        if (err) {
            console.error("Error deleting event:", err.message);
            return res.status(500).send("Error deleting event.");
        }

        res.redirect('/organiser'); // Redirect back to the organiser page
    });
});

// Serve the organiser page with published events
app.get('/organiser', (req, res) => {
    const settingsQuery = `SELECT site_name, site_description FROM site_settings ORDER BY id DESC LIMIT 1`;
    const eventsQuery = `SELECT * FROM events ORDER BY publish_date DESC`; // Get events ordered by publish date

    global.db.all(eventsQuery, (err, events) => {
        if (err) {
            console.error("Error fetching events:", err.message);
            return res.status(500).send("Error retrieving events.");
        }

        global.db.get(settingsQuery, (err, siteSettings) => {
            if (err) {
                console.error("Error fetching site settings:", err.message);
                return res.status(500).send("Error retrieving site settings.");
            }

            res.render('organiser', {
                site_name: siteSettings ? siteSettings.site_name : 'Default Site Name',
                site_description: siteSettings ? siteSettings.site_description : 'Default Description',
                events: events, // Pass events to the template
            });
        });
    });
});


app.get('/organiser', (req, res) => {
    const query = "SELECT * FROM events WHERE is_published = 1"; // Only select published events
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error('Error fetching events:', err.message);
        res.status(500).send('Error fetching events');
      } else {
        res.render('organiser', { events: rows }); // Pass events to the EJS view
      }
    });
  });

// Route to handle unpublishing an event (set is_published to false)
app.post('/unpublish-event/:id', (req, res) => {
    const { id } = req.params;

    // Update the event to mark it as unpublished
    const query = `UPDATE events SET is_published = 0 WHERE id = ?`;

    global.db.run(query, [id], function (err) {
        if (err) {
            console.error("Error unpublishing event:", err.message);
            return res.status(500).send("Error unpublishing event.");
        }

        res.redirect('/organiser'); // Redirect back to the organiser page
    });
});

// Route to display attendee page
// Route to get events for the organiser page
app.get('/organiser', (req, res) => {
    const query = "SELECT * FROM events";
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error('Error fetching events:', err.message);
        res.status(500).send('Error fetching events');
      } else {
        res.render('organiser', { events: rows }); // Render events on the organiser page
      }
    });
  });

//   app.post('/organiser/publish', (req, res) => {
//     const eventId = req.body.id;
//     const currentDateTime = new Date().toISOString(); // Get current date/time in ISO format
    
//     // Ensure publish_date is set to the current timestamp when publishing
//     const sql = "UPDATE events SET publish_date = ?, is_published = 1 WHERE id = ?";
    
//     db.run(sql, [currentDateTime, eventId], function(err) {
//         if (err) {
//             console.error(err.message);
//             return res.status(500).send("Error updating event");
//         }
        
//         // Redirect to events page after publishing
//         res.redirect('/organiser');
//     });
// });

app.post('/organiser/publish', (req, res) => {
    const eventId = req.body.id;
    const currentTime = new Date().toISOString();  // Get current date and time in ISO format

    // Update the event's publish_date and set is_published to true (1)
    db.run(
        'UPDATE events SET is_published = 1, publish_date = ? WHERE id = ?',
        [currentTime, eventId],
        function (err) {
            if (err) {
                console.error('Error updating event:', err);
                return res.status(500).send('Error updating event');
            }

            console.log(`Event ${eventId} published at: ${currentTime}`);

            // Redirect to the organiser page after publishing
            res.redirect('/organiser');
        }
    );
});

app.get('/organiser', (req, res) => {
    db.all('SELECT * FROM events WHERE is_published = 1', (err, events) => {
        if (err) {
            console.error('Error fetching events:', err);
            return res.status(500).send('Error fetching events');
        }

        // Pass events data to the view
        res.render('organiser', { events });
    });
});


  
// Route to display events for attendees
// app.get('/attendee', (req, res) => {
//     db.all("SELECT * FROM events ORDER BY publish_date DESC", (err, rows) => {
//       if (err) {
//         console.error(err.message);
//         return res.status(500).send("Error fetching events");
//       }
  
//       // Pass the sorted events to the template
//       res.render('attendee', { events: rows });
//     });
// });

// app.get('/attendee', (req, res) => {
//     db.all('SELECT * FROM events WHERE is_published = 1', (err, events) => {
//         if (err) {
//             console.error('Error fetching events:', err);
//             return res.status(500).send('Error fetching events');
//         }

//         res.render('attendee', { events });
//     });
// });

app.get('/attendee', (req, res) => {
    db.all('SELECT * FROM events WHERE is_published = 1 ORDER BY publish_date DESC', (err, events) => {
        if (err) {
            console.error('Error fetching events:', err);
            return res.status(500).send('Error fetching events');
        }

        res.render('attendee', { events });
    });
});


  

// Route to render attendee.ejs
app.get('/attendee', (req, res) => {
    res.render('attendee'); // Ensure attendee.ejs exists in the 'views' directory
  });


// Route to render the Attendee Home Page (attendee.ejs)
app.get('/attendee', (req, res) => {
    const query = "SELECT * FROM events WHERE is_published = 1";
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error('Error fetching events:', err.message);
        res.status(500).send('Error fetching events');
      } else {
        res.render('attendee', { events: rows }); // Render the attendee.ejs page
      }
    });
  });

/////////////////////////////////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////////////////////////

// Route to display the event details and a form to buy tickets
app.get('/buy-ticket/:id', (req, res) => {
    const eventId = req.params.id;

    db.get('SELECT * FROM events WHERE id = ?', [eventId], (err, event) => {
        if (err) {
            console.error('Error fetching event:', err);
            return res.status(500).send('Error fetching event');
        }

        if (!event) {
            return res.status(404).send('Event not found');
        }

        res.render('buy-ticket', { event });
    });
});

// Route to handle ticket purchase
// POST route to handle ticket purchase
app.post('/purchase-tickets/:id', (req, res) => {
    const eventId = req.params.id;
    const ticketsToBuy = parseInt(req.body.tickets);  // Number of tickets to buy

    db.get('SELECT * FROM events WHERE id = ?', [eventId], (err, event) => {
        if (err) {
            console.error('Error fetching event:', err);
            return res.redirect('/attendee');
        }

        if (!event) {
            return res.redirect('/attendee');
        }

        if (ticketsToBuy > event.tickets_available) {
            // Simply redirect back to attendee page without any error message
            return res.redirect('/attendee');
        }

        // Update the number of tickets available
        const newTicketsAvailable = event.tickets_available - ticketsToBuy;

        db.run('UPDATE events SET tickets_available = ? WHERE id = ?', [newTicketsAvailable, eventId], function(err) {
            if (err) {
                console.error('Error updating tickets:', err);
                return res.redirect('/attendee');
            }

            // Successfully updated, redirect back to the attendee page
            res.redirect('/attendee');
        });
    });
});



// Route to display the buy ticket page for a specific event
app.get('/buy-tickets/:id', (req, res) => {
    const eventId = req.params.id;
    db.get('SELECT * FROM events WHERE id = ?', [eventId], (err, event) => {
        if (err || !event) {
            return res.status(404).send('Event not found');
        }
        // Render the buy-ticket.ejs page and pass the event data
        res.render('buy-ticket', { event });
    });
});





// Route to handle ticket purchase
// app.post('/purchase/:id', (req, res) => {
//     const eventId = req.params.id;
//     const quantity = req.body.quantity;
    
//     // Get the event details from the database
//     db.get('SELECT * FROM events WHERE id = ?', [eventId], (err, event) => {
//         if (err || !event) {
//             return res.status(404).send('Event not found');
//         }

//         // Check if enough tickets are available
//         if (event.tickets_available < quantity) {
//             // If not enough tickets, redirect with error message
//             return res.redirect('/attendee?error=insufficient-tickets');
//         }

//         // Deduct the number of tickets purchased from tickets_available
//         const updatedTicketsAvailable = event.tickets_available - quantity;

//         // Update the tickets available in the database
//         db.run('UPDATE events SET tickets_available = ? WHERE id = ?', [updatedTicketsAvailable, eventId], function(err) {
//             if (err) {
//                 return res.status(500).send('Error updating tickets');
//             }
//             // Redirect back to the attendee page or show a success message
//             res.redirect('/attendee'); // Or redirect to a success page
//         });
//     });
// });

// Route to handle ticket purchase
app.post('/purchase/:id', (req, res) => {
    const eventId = req.params.id;
    const quantity = req.body.quantity;
    
    // Get the event details from the database
    db.get('SELECT * FROM events WHERE id = ?', [eventId], (err, event) => {
        if (err || !event) {
            return res.status(404).send('Event not found');
        }

        // Check if enough tickets are available
        if (event.tickets_available < quantity) {
            return res.redirect('/purchase-fail');  // Redirect to purchase-fail.ejs
        }

        // Deduct the number of tickets purchased from tickets_available
        const updatedTicketsAvailable = event.tickets_available - quantity;

        // Update the tickets available in the database
        db.run('UPDATE events SET tickets_available = ? WHERE id = ?', [updatedTicketsAvailable, eventId], function(err) {
            if (err) {
                return res.status(500).send('Error updating tickets');
            }
            // Redirect to purchase-pass.ejs after successful purchase
            res.redirect('/purchase-pass');  // Redirect to purchase-pass.ejs
        });
    });
});


// Route to handle successful purchase and show confirmation page
app.get('/purchase-pass', (req, res) => {
    res.render('purchase-pass');  // This renders the 'purchase-pass.ejs' page
});

// Route to handle failed ticket purchase (e.g., insufficient tickets)
app.get('/purchase-fail', (req, res) => {
    res.render('purchase-fail');  // This renders the 'purchase-fail.ejs' page
});




// // Route to display the login page
// app.get('/login', (req, res) => {
//     res.render('login', { error: null }); // Render the login page with no error initially
// });



// // Route to handle login form submission
// app.post('/login', (req, res) => {
//     const { name, password } = req.body;

//     db.get('SELECT * FROM managers WHERE name = ? AND password = ?', [name, password], (err, manager) => {
//         if (err) {
//             console.error('Database error:', err);
//             return res.status(500).send('Database error');
//         }

//         if (!manager) {
//             return res.status(401).send('Invalid credentials');
//         }

//         // Fetch events related to the manager
//         db.all('SELECT * FROM events WHERE manager_id = ?', [manager.id], (err, events) => {
//             if (err) {
//                 console.error('Error fetching events:', err);
//                 return res.status(500).send('Error fetching events');
//             }

//             // Render organiser.ejs with data
//             res.render('organiser', {
//                 site_name: 'Event Manager Dashboard',
//                 site_description: `Welcome, ${manager.name}`,
//                 events: events || [], // Pass events or an empty array
//             });
//         });
//     });
// });
































/////////////////////////////////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////////////////////////
// Serve static files from the 'img' directory
app.use('/img', express.static(path.join(__dirname , 'img')));

// Add all the route handlers in usersRoutes to the app under the path /users
const usersRoutes = require('./routes/users');
app.use('/users', usersRoutes);

// Make the web application listen for HTTP requests
app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});


app.get('/settings', (req, res) => {
    const query = `SELECT site_name, site_description FROM site_settings ORDER BY id DESC LIMIT 1`;

    global.db.get(query, (err, row) => {
        if (err) {
            console.error("Error fetching site settings:", err.message);
            return res.status(500).send("Error retrieving site settings.");
        }
        res.json(row || { site_name: "Default Site Name", site_description: "Default description." });
    });
});