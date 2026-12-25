/*
# Seed starter courses and lessons

1. Plain-English explanation
   Adds the four starter learning paths (HTML & CSS, JavaScript, Python, Web
   Project Lab) and their beginner lessons, each with a short knowledge-check
   quiz. References courses by their stable `slug`, so re-running never
   duplicates rows and works on a fresh database.

2. Tables modified
   - `courses`: 4 rows inserted (ignored if the slug already exists).
   - `lessons`: lessons inserted per course, skipped if that course already
     has any lessons (keeps re-runs idempotent).

3. Security
   - No policy changes; seed data only.
*/

INSERT INTO courses (slug, title, description, level, category, duration, icon, sort_order) VALUES
  ('html-css-foundations', 'HTML & CSS Foundations', 'Build your first web pages and learn how structure and style work together.', 'Beginner', 'Web development', '4 lessons', '▣', 1),
  ('javascript-starter', 'JavaScript Starter', 'Learn variables, functions, conditions, and the building blocks of interactive websites.', 'Beginner', 'Programming', '4 lessons', '⌘', 2),
  ('python-first-steps', 'Python: First Steps', 'Start with readable Python code, simple data, and practical problem solving.', 'Beginner', 'Programming', '4 lessons', '🐍', 3),
  ('web-project-lab', 'Web Project Lab', 'Bring HTML, CSS, and JavaScript together in small creative projects.', 'Beginner', 'Web development', '3 lessons', '✳', 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO lessons (course_id, title, content, quiz, sort_order)
SELECT c.id, l.title, l.content, l.quiz::jsonb, l.sort_order
FROM courses c
JOIN (VALUES
  ('html-css-foundations', 'How the web works', 'A website is made from files that a browser reads. HTML describes the content, CSS controls its appearance, and JavaScript adds behaviour. Try viewing a page as three layers: structure, style, and interaction.', '[{"question":"Which language describes the structure of a web page?","options":["HTML","CSS","JavaScript"],"answer":0},{"question":"Which language is mainly used to style a page?","options":["Python","CSS","SQL"],"answer":1}]', 1),
  ('html-css-foundations', 'Your first HTML page', 'HTML uses elements to describe a page. A heading uses an h1 element, a paragraph uses p, and a link uses a. Most elements have an opening tag and a closing tag. Example: <h1>Hello!</h1> creates a main heading.', '[{"question":"Which tag creates the main heading?","options":["<p>","<h1>","<img>"],"answer":1},{"question":"Which tag creates a paragraph?","options":["<p>","<div> only","<head>"],"answer":0}]', 2),
  ('html-css-foundations', 'Style with CSS', 'CSS rules contain a selector and declarations. For example: p { color: navy; } selects paragraphs and changes their text colour. Properties control details such as spacing, borders, and layout.', '[{"question":"What does CSS control?","options":["Page styling","Database passwords","Server location"],"answer":0}]', 3),
  ('html-css-foundations', 'Mini challenge: profile card', 'Create a small profile card using one heading, one paragraph, and a CSS background colour. Try changing the padding and border radius to see how the layout changes.', '[{"question":"Which CSS property adds inner spacing?","options":["padding","href","console"],"answer":0}]', 4),
  ('javascript-starter', 'Values and variables', 'A variable is a named place to keep a value while a program runs. In JavaScript, const creates a binding that cannot be reassigned, while let allows reassignment. Example: const learner = "Sam"; console.log(learner);', '[{"question":"Which keyword is used for a variable that should not be reassigned?","options":["const","let","repeat"],"answer":0},{"question":"Which command writes a value to the console?","options":["printPage()","console.log()","show.html()"],"answer":1}]', 1),
  ('javascript-starter', 'Make decisions with if', 'An if statement runs code only when a condition is true. Example: const score = 8; if (score >= 5) { console.log("You passed"); } The condition is checked before the code inside the braces runs.', '[{"question":"What does an if statement evaluate?","options":["A condition","A webpage image","A file name"],"answer":0}]', 2),
  ('javascript-starter', 'Functions: reusable steps', 'A function groups instructions under a name so you can use them again. Example: function greet(name) { return "Hello " + name; } Calling greet("Ari") gives back "Hello Ari".', '[{"question":"Why are functions useful?","options":["They group reusable instructions","They turn off the browser","They delete variables"],"answer":0}]', 3),
  ('javascript-starter', 'Mini challenge: tip calculator', 'Write a function called addTax that accepts a price and a tax rate, then returns the total. Test it with two different values in the playground.', '[{"question":"What does return do in a function?","options":["Sends a result back","Changes the font","Opens a new tab"],"answer":0}]', 4),
  ('python-first-steps', 'Printing and variables', 'Python uses print() to display output. You can store text in a variable: learner = "Sam" then print(learner). Text values are called strings.', '[{"question":"Which function displays output in Python?","options":["console.log()","print()","echoHTML()"],"answer":1}]', 1),
  ('python-first-steps', 'Numbers and calculations', 'Python can perform calculations. For example, total = 12 + 8 stores 20. Use * for multiplication and / for division. Try combining calculations with print().', '[{"question":"Which symbol means multiplication in Python?","options":["*","x","%/"],"answer":0}]', 2),
  ('python-first-steps', 'Conditions', 'Use if to make a decision. Python uses indentation to show which instructions belong inside a block: if score >= 5: print("Passed").', '[{"question":"What shows a block in Python?","options":["Indentation","Angle brackets","A semicolon only"],"answer":0}]', 3),
  ('python-first-steps', 'Mini challenge: welcome message', 'Create a variable for a name and print a friendly welcome message that uses the name. Try a second name to check that your code is reusable.', '[{"question":"Which data type stores text?","options":["String","Boolean only","Loop"],"answer":0}]', 4),
  ('web-project-lab', 'Plan a small project', 'Before coding, write down what the project should do. Choose one main feature, sketch the layout, and list the HTML elements you may need.', '[{"question":"What is a useful first step before coding?","options":["Plan the goal","Delete the project","Add random code"],"answer":0}]', 1),
  ('web-project-lab', 'Add interaction', 'JavaScript can respond to a click. A button can have an event listener that runs a function when a visitor clicks it. Keep the interaction clear and useful.', '[{"question":"What can a click event listener do?","options":["Run code after a click","Change your Wi-Fi","Install a browser"],"answer":0}]', 2),
  ('web-project-lab', 'Polish and test', 'Test a project at different screen sizes. Check the text, spacing, links, and keyboard access. Ask someone to try it and use their feedback to improve the experience.', '[{"question":"Why test a site on different screen sizes?","options":["To check responsive layout","To change the domain password","To remove HTML"],"answer":0}]', 3)
) AS l(slug, title, content, quiz, sort_order)
  ON c.slug = l.slug
WHERE NOT EXISTS (SELECT 1 FROM lessons WHERE course_id = c.id);
