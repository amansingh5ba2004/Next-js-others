"use client";
import { useUser } from "@clerk/nextjs";
import { Todo } from "@/app/generated/prisma";
import { use, useCallback, useEffect, useState } from "react";
import {useDebounceValue} from "usehooks-ts";
import { title } from "process";



function Dashboard() {
    const {user} = useUser();
    const [todos, setTodos] = useState<Todo[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);  
    const [totalPages, setTotalPages] = useState(0);
    const [isSubscribed, setIsSubscribed] = useState(false);
    


    const [debouncedSearchTerm] = useDebounceValue(searchTerm, 300);

    const fetchTodos = useCallback(async (page: number) => {
        try {
           const response =  await fetch(`/api/todos?page=${page}&search=${debouncedSearchTerm}`)
           
              if (!response.ok) {
                 throw new Error("Failed to fetch todos");
                }
                const data = await response.json();
                setTodos(data.todos);
                setTotalPages(data.totalPages);
                setCurrentPage(data.currentPage);

        } catch (error) {
           setLoading(true);
           console.error("Error fetching todos:", error);
          
        }
    }, [debouncedSearchTerm, setTodos, setTotalPages, setCurrentPage]);

    useEffect(() => {
        fetchTodos(1); // Fetch the first page on initial render
        fetchSubscriptionStatus(); // Fetch subscription status on initial render
        }, [fetchTodos]);

        const fetchSubscriptionStatus = useCallback(async () => {
            const response = await fetch("/api/subscription");
            if (response.ok) {
                const data = await response.json();
                setIsSubscribed(data.isSubscribed);
            } 
        }, [])

    const handleSearchChange = async (title: string) => {
        try {
           const response =  await fetch('/api/todos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'},
                body: JSON.stringify({ title })
        })
        if(!response.ok) {
            throw new Error("Failed to add todos");
        }
        await fetchTodos(currentPage);
        setSearchTerm(title);

        } catch (error) {
            console.error("Error handling search change:", error);
        }
    }

    const handleUpdateTodo = async (todoId: string, completed: boolean) => {
        try {
            const response = await fetch(`/api/todos/${todoId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ completed }),
            });

            if (!response.ok) {
                throw new Error("Failed to update todo");
            }

            await fetchTodos(currentPage);
        }catch (error) {
            console.error("Error updating todo:", error);
        }
    }

    const handleDeleteTodo = async (todoId: string) => {
        try {
            const response = await fetch(`/api/todos/${todoId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error("Failed to delete todo");
            }

            await fetchTodos(currentPage);
        } catch (error) {
            console.error("Error deleting todo:", error);
        }
    }



    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
            <div className="mb-4">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search todos..."
                    className="border p-2 rounded w-full"
                />
            </div>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <ul className="space-y-2">
                    {todos.map((todo) => (
                        <li key={todo.id} className="flex items-center justify-between">
                            <span className={todo.completed ? "line-through" : ""}>
                                {todo.title}
                            </span>
                            <div>
                                <button
                                    onClick={() => handleUpdateTodo(todo.id, !todo.completed)}
                                    className="bg-blue-500 text-white px-2 py-1 rounded mr-2"
                                >
                                    {todo.completed ? "Undo" : "Complete"}
                                </button>
                                <button
                                    onClick={() => handleDeleteTodo(todo.id)}
                                    className="bg-red-500 text-white px-2 py-1 rounded"
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            <div className="mt-4">
                {Array.from({ length: totalPages }, (_, index) => (
                    <button
                        key={index + 1}
                        onClick={() => fetchTodos(index + 1)}
                        className={`px-3 py-1 rounded ${currentPage === index + 1 ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>
        </div> 
    );
}

export default Dashboard
