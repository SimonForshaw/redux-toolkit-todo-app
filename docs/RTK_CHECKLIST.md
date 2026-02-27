# Redux Toolkit + TypeScript To-Do App - Complete Learning Checklist

## Phase 1: Project Setup & Installation

### 1.1 Create GitHub Repository

- [ ] Go to GitHub and create a new repository named `redux-toolkit-todo-app`
- [ ] Clone the repository to your local machine: `git clone <your-repo-url>`
- [ ] Navigate into the project folder: `cd redux-toolkit-todo-app`

### 1.2 Initialize Vite + React Project

- [ ] Run: `npm create vite@latest . -- --template react-ts`
- [ ] Select "Ignore files and continue" when prompted
- [ ] Select "No" for rolldown (experimental)
- [ ] Install dependencies: `npm install`
- [ ] Test the setup: `npm run dev` (you should see the default Vite + React page)
- [ ] Stop the server (Ctrl+C)

### 1.3 Install Redux Toolkit Dependencies

- [ ] Install Redux Toolkit and React-Redux: `npm install @reduxjs/toolkit react-redux`
  - **Why Redux Toolkit?** It includes Redux core, Immer, Redux Thunk, and Reselect
  - TypeScript types are built-in, no separate `@types` package needed!
  - **Key difference:** One package vs multiple in vanilla Redux

### 1.4 Install and Configure Tailwind CSS

- [ ] Install Tailwind: `npm install -D tailwindcss postcss autoprefixer @tailwindcss/postcss`
- [ ] Initialize Tailwind: `npx tailwindcss init -p`
- [ ] Open `tailwind.config.js` and replace the `content` array:
  ```js
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"];
  ```
- [ ] Open `src/index.css` and replace with:
  ```css
  @import "tailwindcss";
  ```
- [ ] Test Tailwind works

### 1.5 Clean Up Project Structure

- [ ] Delete `src/App.css`
- [ ] Clean out default content in `src/App.tsx` (basic component only)
- [ ] Commit: `git add .` then `git commit -m "Initial setup: Vite + React + TypeScript + Redux Toolkit + Tailwind"`

---

## Phase 2: TypeScript Fundamentals (Quick Primer)

**Same concepts as vanilla Redux, but RTK reduces boilerplate significantly!**

### 2.1 Types vs Interfaces

```typescript
// TYPE - good for primitives, unions, and simple objects
type ID = string | number;
type Status = "active" | "completed" | "deleted";

// INTERFACE - good for object shapes, especially when extending
interface Todo {
  id: string;
  text: string;
  completed: boolean;
}
```

### 2.2 Generics

Redux Toolkit uses generics heavily but hides most complexity:

```typescript
// RTK's PayloadAction is generic
type PayloadAction<P> = {
  type: string;
  payload: P;
};

// You'll use it like:
addTodo: (state, action: PayloadAction<string>) => { ... }
```

### 2.3 Type Inference

RTK excels at type inference - you write less, TypeScript infers more:

```typescript
// RTK infers action types automatically from createSlice
// No manual action type constants needed!
```

---

## Phase 3: Understanding Redux Toolkit Architecture

**Redux Toolkit vs Vanilla Redux:**

| Vanilla Redux                      | Redux Toolkit                         |
| ---------------------------------- | ------------------------------------- |
| Action type constants              | ❌ Not needed                         |
| Action creator functions           | ✅ Auto-generated                     |
| Manual reducer with switch         | ✅ `createSlice` with Immer           |
| `createStore`                      | ✅ `configureStore` (better defaults) |
| Immutable updates (`...spread`)    | ✅ "Mutable" updates (Immer handles)  |
| Multiple files (actions, reducers) | ✅ One slice file                     |
| Manual type definitions            | ✅ Types inferred automatically       |

**RTK Flow:** Component → `dispatch(slice.actions.addTodo())` → Slice Reducer → Store → Component

---

## Phase 4: Set Up Redux Toolkit with TypeScript

### 4.1 Create Folder Structure

- [ ] Create these folders in `src/`:
  - `src/store/` ← **Different from vanilla Redux!**
  - `src/store/slices/` ← **Slices replace actions + reducers**
  - `src/components/`

**Note:** No separate `actions/` and `reducers/` folders - slices combine both!

### 4.2 Define TypeScript Types for Your Todo

- [ ] Create file: `src/store/types/todo.types.ts`
- [ ] Define the Todo interface:

  ```typescript
  export interface Todo {
    id: string;
    text: string;
    completed: boolean;
  }
  ```

- [ ] Define the state type:
  ```typescript
  export interface TodoState {
    todos: Todo[];
  }
  ```

**Why still separate?** Good practice to keep domain types separate from Redux logic.

### 4.3 Create Todo Slice (Replaces Actions + Reducer!)

- [ ] Create file: `src/store/slices/todoSlice.ts`
- [ ] Import RTK and types:

  ```typescript
  import { createSlice, PayloadAction } from "@reduxjs/toolkit";
  import { Todo, TodoState } from "../types/todo.types";
  ```

- [ ] Create the slice:

  ```typescript
  const initialState: TodoState = {
    todos: [],
  };

  const todoSlice = createSlice({
    name: "todos", // Used to generate action types
    initialState,
    reducers: {
      // Each reducer becomes an action creator automatically!
      addTodo: (state, action: PayloadAction<string>) => {
        // Immer lets you write "mutable" code - it's actually immutable!
        state.todos.push({
          id: Date.now().toString(),
          text: action.payload,
          completed: false,
        });
      },

      deleteTodo: (state, action: PayloadAction<string>) => {
        state.todos = state.todos.filter((todo) => todo.id !== action.payload);
      },

      updateTodo: (
        state,
        action: PayloadAction<{ id: string; text: string }>,
      ) => {
        const todo = state.todos.find((t) => t.id === action.payload.id);
        if (todo) {
          todo.text = action.payload.text;
        }
      },

      toggleTodo: (state, action: PayloadAction<string>) => {
        const todo = state.todos.find((t) => t.id === action.payload);
        if (todo) {
          todo.completed = !todo.completed;
        }
      },
    },
  });

  // Export actions (auto-generated!)
  export const { addTodo, deleteTodo, updateTodo, toggleTodo } =
    todoSlice.actions;

  // Export reducer
  export default todoSlice.reducer;
  ```

**Understanding createSlice:**

- `name`: Prefix for generated action types (`todos/addTodo`)
- `initialState`: Starting state
- `reducers`: Object where keys become action creators
- `PayloadAction<T>`: RTK's generic type for typed payloads
- **Immer magic**: Write `state.todos.push()` - looks mutable but isn't!
- **Auto-generated actions**: No manual action creators needed!

**Compare to vanilla Redux:**

- ❌ No action type constants
- ❌ No action creator functions to write
- ❌ No switch statement
- ❌ No spread operators for immutability
- ✅ Everything in one file
- ✅ Types inferred automatically

### 4.4 Create the Store with configureStore

- [ ] Create file: `src/store/store.ts`
- [ ] Set up store and export types:

  ```typescript
  import { configureStore } from "@reduxjs/toolkit";
  import todoReducer from "./slices/todoSlice";

  export const store = configureStore({
    reducer: {
      todos: todoReducer,
    },
    // configureStore includes Redux DevTools by default!
    // Also includes thunk middleware and more
  });

  // Export RootState type - inferred from store
  export type RootState = ReturnType<typeof store.getState>;

  // Export AppDispatch type
  export type AppDispatch = typeof store.dispatch;
  ```

**Benefits of configureStore:**

- Redux DevTools enabled automatically
- Thunk middleware included
- Better error messages in development
- Checks for common mistakes (like state mutation)

---

## Phase 5: Connect Redux Toolkit to React

### 5.1 Provide Store to App

- [ ] Open `src/main.tsx`
- [ ] Import Provider and store:
  ```typescript
  import { Provider } from "react-redux";
  import { store } from "./store/store";
  ```
- [ ] Wrap App with Provider:
  ```typescript
  <Provider store={store}>
    <App />
  </Provider>
  ```

**Note:** Same as vanilla Redux - Provider pattern unchanged!

### 5.2 Create Typed Hooks

- [ ] Create file: `src/store/hooks.ts`
- [ ] Create typed versions:

  ```typescript
  import { useDispatch, useSelector } from "react-redux";
  import type { TypedUseSelectorHook } from "react-redux";
  import type { RootState, AppDispatch } from "./store";

  export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
  export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
  ```

**Note:** Identical to vanilla Redux - hooks pattern unchanged!

---

## Phase 6: Build Components with Redux Toolkit

### 6.1 Create TodoForm Component

- [ ] Create file: `src/components/TodoForm.tsx`
- [ ] Build the component:

  ```typescript
  import { useState, FormEvent } from "react";
  import { useAppDispatch } from "../store/hooks";
  import { addTodo } from "../store/slices/todoSlice";

  export const TodoForm = () => {
    const [text, setText] = useState("");
    const dispatch = useAppDispatch();

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (text.trim()) {
        // Notice: just pass the string directly!
        // No wrapping in { payload: { text } }
        dispatch(addTodo(text));
        setText("");
      }
    };

    return (
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a new todo..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Add
          </button>
        </div>
      </form>
    );
  };
  ```

**Key difference:** `dispatch(addTodo(text))` - cleaner than vanilla Redux where you'd see the full action object structure.

### 6.2 Create TodoItem Component

- [ ] Create file: `src/components/TodoItem.tsx`
- [ ] Build with TypeScript:

  ```typescript
  import { useState } from "react";
  import { useAppDispatch } from "../store/hooks";
  import {
    deleteTodo,
    updateTodo,
    toggleTodo,
  } from "../store/slices/todoSlice";
  import { Todo } from "../store/types/todo.types";

  interface TodoItemProps {
    todo: Todo;
  }

  export const TodoItem = ({ todo }: TodoItemProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(todo.text);
    const dispatch = useAppDispatch();

    const handleDelete = () => {
      dispatch(deleteTodo(todo.id));
    };

    const handleToggle = () => {
      dispatch(toggleTodo(todo.id));
    };

    const handleEdit = () => {
      setIsEditing(true);
      setEditText(todo.text);
    };

    const handleSave = () => {
      if (editText.trim()) {
        // Object payload - RTK handles it cleanly
        dispatch(updateTodo({ id: todo.id, text: editText }));
        setIsEditing(false);
      }
    };

    const handleCancel = () => {
      setEditText(todo.text);
      setIsEditing(false);
    };

    if (isEditing) {
      return (
        <div className="flex items-center gap-2 p-4 bg-white rounded-lg shadow">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="flex-1 px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
          <button
            onClick={handleSave}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 p-4 bg-white rounded-lg shadow">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          className="w-5 h-5 cursor-pointer"
        />
        <span
          className={`flex-1 ${
            todo.completed ? "line-through text-gray-400" : "text-gray-800"
          }`}
        >
          {todo.text}
        </span>
        <button
          onClick={handleEdit}
          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          Delete
        </button>
      </div>
    );
  };
  ```

### 6.3 Create TodoList Component

- [ ] Create file: `src/components/TodoList.tsx`
- [ ] Build with typed selector:

  ```typescript
  import { useAppSelector } from "../store/hooks";
  import { TodoItem } from "./TodoItem";

  export const TodoList = () => {
    const todos = useAppSelector((state) => state.todos.todos);
    // Note: state.todos (slice) .todos (array)

    if (todos.length === 0) {
      return (
        <div className="text-center text-gray-500 py-8">
          No todos yet. Add one above!
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </div>
    );
  };
  ```

**Note:** `state.todos.todos` - first `todos` is the slice name (from configureStore), second is the array in state.

### 6.4 Update App Component

- [ ] Open `src/App.tsx`
- [ ] Import and compose (same as vanilla Redux):

  ```typescript
  import { TodoForm } from "./components/TodoForm";
  import { TodoList } from "./components/TodoList";

  function App() {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
            Redux Toolkit + TypeScript Todo App
          </h1>
          <div className="bg-gray-50 rounded-xl shadow-lg p-6">
            <TodoForm />
            <TodoList />
          </div>
        </div>
      </div>
    );
  }

  export default App;
  ```

---

## Phase 7: Testing & Understanding Redux Toolkit Benefits

### 7.1 Test the App

- [ ] Run: `npm run dev`
- [ ] Test all CRUD operations
- [ ] Try the toggle complete feature
- [ ] Open Redux DevTools in browser (F12) and explore the Actions tab
- [ ] Verify everything works!

### 7.2 Compare to Vanilla Redux

Open your vanilla Redux project side-by-side and compare:

**File count:**

- Vanilla Redux: `actionTypes.ts`, `todoActions.ts`, `todoReducer.ts`, `store.ts`
- Redux Toolkit: `todoSlice.ts`, `store.ts`
- **Result:** 50% fewer files!

**Lines of code:**

- [ ] Count lines in vanilla Redux action/reducer files
- [ ] Count lines in Redux Toolkit slice file
- [ ] **Observation:** RTK is significantly less code for same functionality

**Type safety:**

- [ ] Both have full type safety
- [ ] RTK types are auto-inferred, vanilla required manual interfaces
- [ ] RTK's `PayloadAction<T>` simplifies action typing

### 7.3 Experience Redux DevTools

Redux Toolkit enables Redux DevTools automatically:

- [ ] Open browser DevTools (F12) → Redux tab
- [ ] Add a todo and watch the action appear: `todos/addTodo`
- [ ] See the action payload automatically
- [ ] Use "Jump" feature to time-travel through state changes
- [ ] Try "Skip" to skip actions
- [ ] Export/import state for debugging

**Key insight:** This was possible in vanilla Redux but required manual setup. RTK includes it by default!

### 7.4 Understand Immer's Magic

Try this experiment in your slice:

- [ ] In `addTodo`, change from:
  ```typescript
  state.todos.push({ ... });
  ```
  to explicit return (vanilla Redux style):
  ```typescript
  return {
    ...state,
    todos: [...state.todos, { ... }]
  };
  ```
- [ ] Both work! Immer lets you choose your style
- [ ] Change back to "mutable" style - it's cleaner

**Why Immer?** You write simple, readable code. Immer ensures immutability behind the scenes.

---

## Phase 8: Redux Toolkit Best Practices

### 8.1 Key Patterns You've Learned

- [ ] **Use createSlice** - combines actions, reducers, and types
- [ ] **Use configureStore** - better defaults than createStore
- [ ] **Write "mutable" logic** in reducers - Immer handles immutability
- [ ] **Use PayloadAction<T>** - for typed action payloads
- [ ] **Keep domain types separate** - `todo.types.ts` for reusability
- [ ] **One slice per feature** - todos, users, filters, etc.
- [ ] **Export actions and reducer** from slice

### 8.2 Common Redux Toolkit Patterns

**Preparing actions (custom payload logic):**

```typescript
addTodo: {
  reducer: (state, action: PayloadAction<Todo>) => {
    state.todos.push(action.payload);
  },
  prepare: (text: string) => {
    return {
      payload: {
        id: Date.now().toString(),
        text,
        completed: false
      }
    };
  }
}
```

**Selectors (memorized state access):**

```typescript
// In slice file
export const selectAllTodos = (state: RootState) => state.todos.todos;
export const selectCompletedTodos = (state: RootState) =>
  state.todos.todos.filter((t) => t.completed);

// In component
const completed = useAppSelector(selectCompletedTodos);
```

### 8.3 When to Use createAsyncThunk

For async operations (API calls), RTK provides `createAsyncThunk`:

```typescript
export const fetchTodos = createAsyncThunk("todos/fetch", async () => {
  const response = await fetch("/api/todos");
  return response.json();
});

// In slice
extraReducers: (builder) => {
  builder
    .addCase(fetchTodos.pending, (state) => {
      state.loading = true;
    })
    .addCase(fetchTodos.fulfilled, (state, action) => {
      state.todos = action.payload;
      state.loading = false;
    });
};
```

---

## Phase 9: Final Polish & Comparison

### 9.1 Code Review Checklist

- [ ] All files use `.ts` or `.tsx` extensions
- [ ] Slice exports actions and reducer
- [ ] Store uses `configureStore`
- [ ] Components use typed hooks
- [ ] No TypeScript errors
- [ ] Redux DevTools working

### 9.2 Update README

- [ ] Document Redux Toolkit usage
- [ ] Note differences from vanilla Redux
- [ ] List key benefits observed:
  - Less boilerplate
  - Auto-generated actions
  - Immer for immutability
  - DevTools included
  - Better TypeScript inference

### 9.3 Create Comparison Document

- [ ] Create `COMPARISON.md` in docs folder
- [ ] Side-by-side comparison of:
  - File structure
  - Lines of code
  - Type definitions
  - Developer experience
- [ ] Note when to use vanilla Redux vs RTK

### 9.4 Final Commit

- [ ] Format code consistently
- [ ] Run: `npm run build` to ensure it builds
- [ ] `git add .`
- [ ] `git commit -m "Complete Redux Toolkit + TypeScript todo app"`
- [ ] `git push origin main`

---

## Phase 10: Advanced Redux Toolkit Features

### 10.1 RTK Query (Advanced)

RTK includes RTK Query for API management:

- [ ] Research RTK Query basics
- [ ] Create an API slice for todos
- [ ] Replace local state with server state
- [ ] Automatic caching and refetching

### 10.2 Entity Adapter (Advanced)

For normalized state management:

```typescript
import { createEntityAdapter } from "@reduxjs/toolkit";

const todosAdapter = createEntityAdapter<Todo>();

const todosSlice = createSlice({
  name: "todos",
  initialState: todosAdapter.getInitialState(),
  reducers: {
    addTodo: todosAdapter.addOne,
    removeTodo: todosAdapter.removeOne,
    updateTodo: todosAdapter.updateOne,
  },
});
```

- [ ] Refactor todos to use Entity Adapter
- [ ] Observe automatic CRUD operations
- [ ] Use selectors from adapter

### 10.3 Multiple Slices

- [ ] Create a `filterSlice` for todo filters
- [ ] Combine multiple slices in store
- [ ] Share types between slices
- [ ] Use selectors to combine data

### 10.4 Middleware

- [ ] Create custom middleware for logging
- [ ] Add to `configureStore`
- [ ] Explore included middleware (thunk, etc.)

---

## Key Comparison: Vanilla Redux vs Redux Toolkit

### What RTK Eliminates

| Vanilla Redux                 | Redux Toolkit     |
| ----------------------------- | ----------------- |
| Action type constants         | ❌ Not needed     |
| Action creator functions      | ✅ Auto-generated |
| Switch statements in reducers | ✅ Object methods |
| Spread operators for state    | ✅ Immer handles  |
| Manual action interfaces      | ✅ PayloadAction  |
| Multiple files per feature    | ✅ Single slice   |

### What RTK Adds

- **Immer:** Write "mutable" code safely
- **DevTools:** Enabled by default
- **Better defaults:** Middleware, serialization checks
- **RTK Query:** Optional data fetching
- **Entity Adapter:** Normalized state helpers

### When to Use Each

**Use Vanilla Redux when:**

- Learning Redux fundamentals
- Need to understand how Redux works under the hood
- Working with legacy code
- Extreme bundle size constraints

**Use Redux Toolkit when:**

- Starting new projects
- Want less boilerplate
- Need modern best practices
- Want better TypeScript experience
- **Recommended by Redux team for all new apps**

---

## Reflection Questions

After completing both checklists, you should be able to answer:

1. How does `createSlice` replace action creators and reducers?
2. What is Immer and why does RTK include it?
3. Why don't you need action type constants in RTK?
4. How does `PayloadAction<T>` simplify typing?
5. What's the difference between `createStore` and `configureStore`?
6. How much code did RTK save compared to vanilla Redux?
7. When would you still use vanilla Redux?
8. What does `prepare` do in a reducer?

---

## Resources

**Official Redux Toolkit Docs:**

- https://redux-toolkit.js.org/
- https://redux-toolkit.js.org/tutorials/typescript

**Migration Guide:**

- https://redux-toolkit.js.org/usage/usage-guide#migrating-to-redux-toolkit

**Style Guide:**

- https://redux.js.org/style-guide/

---

**Congratulations! You now understand both vanilla Redux and Redux Toolkit. You've seen why RTK is the recommended approach, but you also understand what it abstracts away. This makes you a more effective Redux developer!** 🎉
