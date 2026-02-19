import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { Habit } from "@/types/habit";
import { formatDate, generateId } from "@/types/habit";

type HabitContextType = {
  habits: Habit[];
  loading: boolean;
  addHabit: (habit: Omit<Habit, "id" | "completions" | "createdAt" | "order">) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleCompletion: (id: string, date?: string) => Promise<void>;
  reorderHabits: (fromIndex: number, toIndex: number) => void;
};

const HabitContext = createContext<HabitContextType>({
  habits: [],
  loading: true,
  addHabit: async () => {},
  updateHabit: async () => {},
  deleteHabit: async () => {},
  toggleCompletion: async () => {},
  reorderHabits: () => {},
});

export function HabitProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch habits + completions
  const fetchHabits = useCallback(async () => {
    if (!user) { setHabits([]); setLoading(false); return; }
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/habits/${user._id}`);
      const result = await res.json();
      if (res.ok && result.habits) {
        setHabits(result.habits.map((h: any) => ({
          id: h._id,
          name: h.name,
          icon: h.icon,
          colorId: h.colorId,
          reminderEnabled: h.reminderEnabled,
          reminderTime: h.reminderTime,
          repeatDays: h.repeatDays,
          completions: h.completions || [],
          createdAt: h.createdAt,
          order: h.order,
        })));
      } else {
        setHabits([]);
      }
    } catch (e) {
      setHabits([]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const addHabit = useCallback(async (habit: Omit<Habit, "id" | "completions" | "createdAt" | "order">) => {
    if (!user) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/habits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...habit,
          userId: user._id,
        }),
      });
      const result = await res.json();
      if (res.ok && result.habit) {
        setHabits((prev) => [...prev, {
          id: result.habit._id,
          name: result.habit.name,
          icon: result.habit.icon,
          colorId: result.habit.colorId,
          reminderEnabled: result.habit.reminderEnabled,
          reminderTime: result.habit.reminderTime,
          repeatDays: result.habit.repeatDays,
          completions: [],
          createdAt: result.habit.createdAt,
          order: result.habit.order,
        }]);
      }
    } catch (e) {
      // Optionally handle error
    }
  }, [user]);

  const updateHabit = useCallback(async (id: string, updates: Partial<Habit>) => {
    if (!user) return;
    await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/habits/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    setHabits((prev) => prev.map((h) => h.id === id ? { ...h, ...updates } : h));
  }, [user]);

  const deleteHabit = useCallback(async (id: string) => {
    if (!user) return;
    await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/habits/${id}`, { method: 'DELETE' });
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }, [user]);

  const toggleCompletion = useCallback(async (id: string, date?: string) => {
    if (!user) return;
    const dateStr = date || formatDate(new Date());
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;

    const has = habit.completions.includes(dateStr);
    let response;
    if (has) {
      response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/habits/${id}/completion`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: dateStr, userId: user._id }),
      });
    } else {
      response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/habits/${id}/completion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: dateStr, userId: user._id }),
      });
    }
    if (response && response.ok) {
      const result = await response.json();
      setHabits((prev) => prev.map((h) => {
        if (h.id !== id) return h;
        return {
          ...h,
          completions: result.habit.completions || [],
        };
      }));
    }
  }, [user, habits]);

  const reorderHabits = useCallback((fromIndex: number, toIndex: number) => {
    setHabits((prev) => {
      const arr = [...prev];
      const [moved] = arr.splice(fromIndex, 1);
      arr.splice(toIndex, 0, moved);
      const reordered = arr.map((h, i) => ({ ...h, order: i }));
      // Update in background
      reordered.forEach((h) => {
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/habits/${h.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: h.order }),
        });
      });
      return reordered;
    });
  }, []);

  return (
    <HabitContext.Provider value={{ habits, loading, addHabit, updateHabit, deleteHabit, toggleCompletion, reorderHabits }}>
      {children}
    </HabitContext.Provider>
  );
}

export const useHabits = () => useContext(HabitContext);
