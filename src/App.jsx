// App.jsx - functional TODO app with persistence and improved UX
import React, { useEffect, useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.css";
import "./App.css";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Button from "react-bootstrap/Button";
import InputGroup from "react-bootstrap/InputGroup";
import FormControl from "react-bootstrap/FormControl";
import ListGroup from "react-bootstrap/ListGroup";

const STORAGE_KEY = "todos:v1";

function makeId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export default function App() {
    const [input, setInput] = useState("");
    const [todos, setTodos] = useState([]);
        const [filter, setFilter] = useState("all"); // all | active | completed
    const inputRef = useRef(null);

    // load
    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) setTodos(JSON.parse(raw));
        } catch (e) {
            console.error("Failed to load todos", e);
        }
    }, []);

    // persist
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
        } catch (e) {
            console.error("Failed to save todos", e);
        }
    }, [todos]);

    const addTodo = () => {
        const value = input.trim();
        if (!value) return;
        const newTodo = { id: makeId(), value, done: false };
        setTodos((t) => [newTodo, ...t]);
        setInput("");
        inputRef.current?.focus();
    };

    const removeTodo = (id) => setTodos((t) => t.filter((x) => x.id !== id));

    const toggleTodo = (id) => setTodos((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));

    const editTodo = (id) => {
        const todo = todos.find((t) => t.id === id);
        if (!todo) return;
        const edited = prompt("Edit todo", todo.value);
        if (edited === null) return; // cancelled
        const trimmed = edited.trim();
        if (!trimmed) return;
        setTodos((t) => t.map((x) => (x.id === id ? { ...x, value: trimmed } : x)));
    };

    const onKeyDown = (e) => {
        if (e.key === "Enter") addTodo();
    };

    const remaining = useMemo(() => todos.filter((t) => !t.done).length, [todos]);

        const filtered = todos.filter((t) => (filter === "all" ? true : filter === "active" ? !t.done : t.done));

        const clearCompleted = () => setTodos((t) => t.filter((x) => !x.done));

        return (
        <Container className="py-4">
            <Row className="justify-content-center mb-3">
                <h1 style={{ fontWeight: "700", fontSize: "2.25rem" }}>Todo List</h1>
            </Row>

            <Row className="justify-content-center mb-4">
                <Col md={6} lg={5}>
                    <InputGroup>
                        <FormControl
                            ref={inputRef}
                            placeholder="Add a todo..."
                            aria-label="Add a todo"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={onKeyDown}
                            size="lg"
                        />
                        <Button variant="dark" onClick={addTodo} aria-label="Add todo">
                            Add
                        </Button>
                    </InputGroup>
                </Col>
            </Row>

                    <Row className="justify-content-center">
                <Col md={6} lg={5}>
                            <div className="meta-row">
                                <div className="mb-2 text-muted">{remaining} remaining</div>
                                <div className="todo-controls">
                                    <div className="filter-bar" role="tablist" aria-label="Filter todos">
                                        <button className={`filter-btn ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>All</button>
                                        <button className={`filter-btn ${filter === "active" ? "active" : ""}`} onClick={() => setFilter("active")}>Active</button>
                                        <button className={`filter-btn ${filter === "completed" ? "active" : ""}`} onClick={() => setFilter("completed")}>Completed</button>
                                    </div>
                                    <button className="clear-btn" onClick={clearCompleted} aria-label="Clear completed todos">Clear completed</button>
                                </div>
                            </div>

                            <ListGroup as="ul">
                                {filtered.map((todo) => (
                            <ListGroup.Item
                                as="li"
                                key={todo.id}
                                className="d-flex align-items-center justify-content-between"
                            >
                                <div className="d-flex align-items-center">
                                    <input
                                        type="checkbox"
                                        className="me-2"
                                        checked={!!todo.done}
                                        onChange={() => toggleTodo(todo.id)}
                                        aria-label={`Mark ${todo.value} as ${todo.done ? "not done" : "done"}`}
                                    />
                                            <span className="todo-item-text" style={{ textDecoration: todo.done ? "line-through" : "none" }}>{todo.value}</span>
                                </div>

                                <div>
                                    <Button variant="light" size="sm" className="me-2" onClick={() => editTodo(todo.id)}>
                                        Edit
                                    </Button>
                                    <Button variant="outline-danger" size="sm" onClick={() => removeTodo(todo.id)}>
                                        Delete
                                    </Button>
                                </div>
                            </ListGroup.Item>
                        ))}
                        {todos.length === 0 && (
                            <ListGroup.Item className="text-center text-muted">No todos yet — add one above</ListGroup.Item>
                        )}
                    </ListGroup>
                </Col>
            </Row>
        </Container>
    );
}