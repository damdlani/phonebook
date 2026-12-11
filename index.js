const express = require("express");
const app = express();
const morgan = require("morgan");
app.use(express.static("dist"));

app.use(express.json());
// log like "tiny", plus the request body for POST
app.use(
  morgan((tokens, request, response) =>
    [
      tokens.method(request, response),
      tokens.url(request, response),
      tokens.status(request, response),
      tokens.res(request, response, "content-length"),
      "-",
      tokens["response-time"](request, response),
      "ms",
      request.method === "POST" ? JSON.stringify(request.body) : "",
    ].join(" "),
  ),
);
const cors = require("cors");

app.use(cors());

let phonebook = [
  {
    id: "1",
    name: "Arto Hellas",
    number: "040-123456",
  },
  {
    id: "2",
    name: "Ada Lovelace",
    number: "39-44-5323523",
  },
  {
    id: "3",
    name: "Dan Abramov",
    number: "12-43-234345",
  },
  {
    id: "4",
    name: "Mary Poppendieck",
    number: "39-23-6423122",
  },
];

const getRandomID = () => {
  return Math.floor(Math.random() * 1000000);
};

app.get("/", (request, response) => {
  response.status(200).end("Hello");
});

app.get("/api/persons", (request, response) => {
  response.json(phonebook);
});

app.post("/api/persons", (request, response) => {
  const { body } = request;
  const { name, number } = body;
  const isNameUnique = phonebook.every((person) => person.name !== name);

  if (!name || !number) {
    response.status(400).json({ error: "Missing number or name" });
    return;
  }
  if (!isNameUnique) {
    response.status(400).json({ error: "Name must be unique" });
    return;
  }

  const person = {
    id: String(getRandomID()),
    name,
    number: number,
  };

  phonebook.push(person);

  response.json(person);
});

app.get("/api/persons/:id", (request, response) => {
  const id = request.params.id;

  const person = phonebook.find((phone) => phone.id === id);
  if (!person) {
    response.status(404).end("Incorrect id");
    return;
  }
  response.json(person);
});

app.delete("/api/persons/:id", (request, response) => {
  const id = request.params.id;
  phonebook = phonebook.filter((person) => person.id !== id);
  response.status(204).end();
  return;
});

app.get("/info", (request, response) => {
  const numberOfPeople = phonebook.length;
  const info = `Phonebook has info for ${numberOfPeople} ${numberOfPeople !== 1 ? "people" : "person"}`;
  const date = new Date();

  response.send(`<p>${info}</p><p>${date}</p>`);
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
