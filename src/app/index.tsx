import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import Checkbox from "expo-checkbox";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type TodoItem = {
  id: number;
  title: string;
  isDone: boolean;
};

const TODO_STORAGE_KEY = "todo-list-data-v1";

export default function Index() {
  const [todoData, setTodoData] = useState<TodoItem[]>([
    {
      id: 1,
      title: "Todo 1",
      isDone: false,
    },
    {
      id: 2,
      title: "Todo 2",
      isDone: false,
    },
    {
      id: 3,
      title: "Todo 3",
      isDone: false,
    },
  ]);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  const [taskTitle, setTaskTitle] = useState("");
  const [searchText, setSearchText] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  useEffect(() => {
    const loadTodos = async () => {
      try {
        const storedTodos = await AsyncStorage.getItem(TODO_STORAGE_KEY);

        if (storedTodos) {
          const parsedTodos = JSON.parse(storedTodos) as TodoItem[];
          setTodoData(parsedTodos);
        }
      } catch (error) {
        console.log("AsyncStorage read error", error);
      } finally {
        setHasLoadedStorage(true);
      }
    };

    loadTodos();
  }, []);

  useEffect(() => {
    const saveTodos = async () => {
      if (!hasLoadedStorage) {
        return;
      }

      try {
        await AsyncStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todoData));
      } catch (error) {
        console.log("AsyncStorage write error", error);
      }
    };

    saveTodos();
  }, [hasLoadedStorage, todoData]);

  const filteredTodos = useMemo(() => {
    const normalizedSearchText = searchText.trim().toLowerCase();

    if (!normalizedSearchText) {
      return todoData;
    }

    return todoData.filter((item) =>
      item.title.toLowerCase().includes(normalizedSearchText)
    );
  }, [searchText, todoData]);

  const addTodo = () => {
    const normalizedTitle = taskTitle.trim();

    if (!normalizedTitle) {
      return;
    }

    const newTodo = {
      id: Date.now(),
      title: normalizedTitle,
      isDone: false,
    };

    setTodoData((previousTodos) => [newTodo, ...previousTodos]);
    setTaskTitle("");
  };

  const deleteTodo = (id: number) => {
    setTodoData((previousTodos) =>
      previousTodos.filter((todo) => todo.id !== id)
    );

    if (editingId === id) {
      setEditingId(null);
      setEditingTitle("");
    }
  };

  const toggleTodo = (id: number) => {
    setTodoData((previousTodos) =>
      previousTodos.map((todo) =>
        todo.id === id ? { ...todo, isDone: !todo.isDone } : todo
      )
    );
  };

  const startEditTodo = (todo: TodoItem) => {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  };

  const updateTodo = () => {
    const normalizedTitle = editingTitle.trim();

    if (!normalizedTitle || editingId === null) {
      return;
    }

    setTodoData((previousTodos) =>
      previousTodos.map((todo) =>
        todo.id === editingId ? { ...todo, title: normalizedTitle } : todo
      )
    );

    setEditingId(null);
    setEditingTitle("");
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => {
            alert("Menu pressed");
          }}
        >
          <Ionicons name="menu" size={28} color="#1f2937" />
        </TouchableOpacity>

        <Text style={styles.title}>My Todo List</Text>

        <TouchableOpacity style={styles.headerImage} onPress={() => {}}>
          <Image
            source={{ uri: "https://i.pravatar.cc/50" }}
            style={styles.avatar}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={24} color="#9ca3af" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor="#9ca3af"
          clearButtonMode="always"
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <View style={styles.addContainer}>
        <TextInput
          style={styles.addInput}
          placeholder="Add a new todo"
          placeholderTextColor="#9ca3af"
          value={taskTitle}
          onChangeText={setTaskTitle}
        />
        <TouchableOpacity style={styles.addButton} onPress={addTodo}>
          <Ionicons name="add" size={24} color="white" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredTodos}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.todoContainer}>
            <View style={styles.todoInfoContainer}>
              <Checkbox
                value={item.isDone}
                onValueChange={() => toggleTodo(item.id)}
              />

              {editingId === item.id ? (
                <View style={styles.editContainer}>
                  <TextInput
                    style={styles.editInput}
                    value={editingTitle}
                    onChangeText={setEditingTitle}
                    autoFocus
                  />
                  <TouchableOpacity onPress={updateTodo}>
                    <Ionicons name="checkmark" size={24} color="#16a34a" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setEditingId(null);
                      setEditingTitle("");
                    }}
                  >
                    <Ionicons name="close" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>
              ) : (
                <Text
                  style={[
                    styles.todoTitle,
                    item.isDone && styles.todoTitleDone,
                  ]}
                >
                  {item.title}
                </Text>
              )}
            </View>

            {editingId !== item.id && (
              <View style={styles.actionContainer}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => startEditTodo(item)}
                >
                  <Ionicons name="create-outline" size={22} color="#2563eb" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteTodo(item.id)}
                >
                  <Ionicons name="trash" size={22} color="#ef4444" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: "#f5f5f5",
  },
  header: {
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
  },
  menuButton: {
    justifyContent: "center",
    alignItems: "center",
    width: 40,
    height: 40,
  },
  title: {
    flex: 1,
    textAlign: "center",
    color: "#111827",
    fontSize: 24,
    fontWeight: "700",
  },
  headerImage: {
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  searchInput: {
    marginLeft: 10,
    color: "#111827",
    flex: 1,
    fontSize: 15,
  },
  addContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },
  addInput: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#111827",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563eb",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addButtonText: {
    color: "white",
    marginLeft: 6,
    fontWeight: "700",
  },
  listContent: {
    paddingBottom: 20,
  },
  todoContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  todoInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  todoTitle: {
    marginLeft: 10,
    color: "#111827",
    fontSize: 16,
  },
  todoTitleDone: {
    color: "#9ca3af",
    textDecorationLine: "line-through",
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  editButton: {
    marginRight: 12,
  },
  deleteButton: {
    justifyContent: "center",
    alignItems: "center",
  },
  editContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginLeft: 10,
  },
  editInput: {
    flex: 1,
    color: "#111827",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#d1d5db",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
});
