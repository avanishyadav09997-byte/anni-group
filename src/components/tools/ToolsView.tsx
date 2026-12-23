import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { WhiteboardCanvas } from './WhiteboardCanvas';
import {
  Wrench,
  BarChart2,
  Calendar,
  CheckSquare,
  FileText,
  Palette,
  DollarSign,
  Plus,
  Trash2,
  CheckCircle2,
  User,
  Clock,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

export const ToolsView: React.FC = () => {
  const {
    polls,
    events,
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    notes,
    saveNote,
    deleteNote,
    expenses,
    addExpense,
    deleteExpense,
    currentUser,
    createPoll,
    createEvent,
  } = useApp();

  const [activeTool, setActiveTool] = useState<'polls' | 'events' | 'tasks' | 'notes' | 'whiteboard' | 'expenses'>('polls');

  // Task form state
  const [taskTitle, setTaskTitle] = useState('');

  // Note form state
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [isCreatingNote, setIsCreatingNote] = useState(false);

  // Expense form state
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');

  // Poll Creator modal state
  const [pollQ, setPollQ] = useState('');
  const [pollOpts, setPollOpts] = useState(['', '']);

  // Event Creator modal state
  const [evTitle, setEvTitle] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evDate, setEvDate] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addTask(taskTitle.trim());
    setTaskTitle('');
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    saveNote(isCreatingNote ? null : selectedNoteId, noteTitle.trim(), noteContent);
    setIsCreatingNote(false);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expAmount) return;
    addExpense(expTitle.trim(), parseFloat(expAmount), [currentUser.id]);
    setExpTitle('');
    setExpAmount('');
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOpts = pollOpts.filter((o) => o.trim() !== '');
    if (!pollQ.trim() || cleanOpts.length < 2) return;
    createPoll(pollQ.trim(), cleanOpts);
    setPollQ('');
    setPollOpts(['', '']);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDate) return;
    createEvent(evTitle.trim(), evDesc.trim(), new Date(evDate).toISOString());
    setEvTitle('');
    setEvDesc('');
    setEvDate('');
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 p-6 overflow-y-auto custom-scrollbar">
      {/* Tools Top Bar */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-indigo-400" />
            Group Community Productivity Tools
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Polls, Events, Shared Tasks, Wiki Notes, Whiteboard, and Expense Splitter.
          </p>
        </div>
      </div>

      {/* Tool Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-zinc-800 pb-2 overflow-x-auto custom-scrollbar">
        <button
          onClick={() => setActiveTool('polls')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTool === 'polls'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <BarChart2 className="w-4 h-4" /> Group Polls
        </button>

        <button
          onClick={() => setActiveTool('events')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTool === 'events'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <Calendar className="w-4 h-4" /> Events & Calendar
        </button>

        <button
          onClick={() => setActiveTool('tasks')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTool === 'tasks'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <CheckSquare className="w-4 h-4" /> Shared To-Do
        </button>

        <button
          onClick={() => setActiveTool('notes')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTool === 'notes'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <FileText className="w-4 h-4" /> Group Wiki
        </button>

        <button
          onClick={() => setActiveTool('whiteboard')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTool === 'whiteboard'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <Palette className="w-4 h-4" /> Whiteboard
        </button>

        <button
          onClick={() => setActiveTool('expenses')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTool === 'expenses'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <DollarSign className="w-4 h-4" /> Expense Splitter
        </button>
      </div>

      {/* Tool Views */}
      {activeTool === 'polls' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Poll Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-400" /> Create Group Poll
            </h3>

            <form onSubmit={handleCreatePoll} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Question</label>
                <input
                  type="text"
                  required
                  value={pollQ}
                  onChange={(e) => setPollQ(e.target.value)}
                  placeholder="e.g. When should we host our next voice room?"
                  className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs text-zinc-400">Options</label>
                {pollOpts.map((opt, i) => (
                  <input
                    key={i}
                    type="text"
                    required
                    value={opt}
                    onChange={(e) => {
                      const updated = [...pollOpts];
                      updated[i] = e.target.value;
                      setPollOpts(updated);
                    }}
                    placeholder={`Option ${i + 1}`}
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                ))}

                <button
                  type="button"
                  onClick={() => setPollOpts([...pollOpts, ''])}
                  className="text-xs text-indigo-400 hover:underline pt-1"
                >
                  + Add Option
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-xs transition-colors"
              >
                Publish Poll to Group
              </button>
            </form>
          </div>

          {/* Active Polls Summary */}
          <div className="space-y-3">
            <h3 className="font-bold text-white text-sm">Active Group Polls ({polls.length})</h3>
            {polls.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500 bg-zinc-900/40 rounded-2xl border border-zinc-800">
                No active polls yet.
              </div>
            ) : (
              polls.map((poll) => (
                <div key={poll.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-2">
                  <h4 className="font-semibold text-white text-xs">{poll.question}</h4>
                  <div className="space-y-1.5 pt-1">
                    {poll.options.map((opt) => (
                      <div key={opt.id} className="text-xs text-zinc-300 flex justify-between bg-zinc-950 p-2 rounded-lg border border-zinc-800/80">
                        <span>{opt.text}</span>
                        <span className="font-mono text-indigo-400">{opt.votes.length} votes</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTool === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Event */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" /> Schedule Group Event
            </h3>

            <form onSubmit={handleCreateEvent} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="e.g. Monthly Community Town Hall"
                  className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={evDesc}
                  onChange={(e) => setEvDesc(e.target.value)}
                  placeholder="Details..."
                  className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl text-xs transition-colors"
              >
                Post Event to Calendar
              </button>
            </form>
          </div>

          {/* Events List */}
          <div className="space-y-3">
            <h3 className="font-bold text-white text-sm">Group Calendar Events ({events.length})</h3>
            {events.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500 bg-zinc-900/40 rounded-2xl border border-zinc-800">
                No events scheduled yet.
              </div>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-xs">{ev.title}</h4>
                    <span className="text-[10px] text-emerald-400 font-mono">
                      {new Date(ev.dateTime).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">{ev.description}</p>
                  <p className="text-[11px] text-indigo-400 pt-1">
                    RSVP: {ev.goingUsers.length} Going • {ev.maybeUsers.length} Maybe
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTool === 'tasks' && (
        <div className="max-w-xl space-y-4">
          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add group to-do task..."
              className="flex-1 px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
            >
              Add Task
            </button>
          </form>

          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                      task.completed
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'border-zinc-700 bg-zinc-950'
                    }`}
                  >
                    {task.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                  <span
                    className={`text-xs ${
                      task.completed ? 'line-through text-zinc-500' : 'text-zinc-200'
                    }`}
                  >
                    {task.title}
                  </span>
                </div>

                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1 text-zinc-500 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTool === 'notes' && (
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-1 space-y-2">
            <button
              onClick={() => {
                setIsCreatingNote(true);
                setNoteTitle('');
                setNoteContent('');
              }}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> New Wiki Note
            </button>

            {notes.map((note) => (
              <button
                key={note.id}
                onClick={() => {
                  setSelectedNoteId(note.id);
                  setNoteTitle(note.title);
                  setNoteContent(note.content);
                  setIsCreatingNote(false);
                }}
                className={`w-full text-left p-3 rounded-xl border text-xs transition-colors ${
                  selectedNoteId === note.id && !isCreatingNote
                    ? 'bg-zinc-800 border-indigo-500/80 text-white font-medium'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <p className="font-semibold truncate">{note.title}</p>
                <p className="text-[10px] text-zinc-500 truncate mt-0.5">Updated by {note.updatedBy}</p>
              </button>
            ))}
          </div>

          <div className="col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <form onSubmit={handleSaveNote} className="space-y-3">
              <input
                type="text"
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note Title..."
                className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
              />

              <textarea
                rows={8}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Write group guidelines, specs, or documentation..."
                className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-none font-mono"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTool === 'whiteboard' && <WhiteboardCanvas />}

      {activeTool === 'expenses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" /> Split Group Expense
            </h3>

            <form onSubmit={handleAddExpense} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Expense Title</label>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="e.g. Group Dinner / Server Hosting"
                  className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Total Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="45.00"
                  className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl text-xs"
              >
                Add Expense
              </button>
            </form>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-white text-sm">Group Expenses ({expenses.length})</h3>
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-white text-xs">{exp.title}</p>
                  <p className="text-[10px] text-zinc-400">
                    Paid by {exp.paidByName || 'Member'} • Equal Split
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-emerald-400 font-bold text-sm">
                    ${exp.amount.toFixed(2)}
                  </span>
                  <button onClick={() => deleteExpense(exp.id)} className="text-zinc-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
