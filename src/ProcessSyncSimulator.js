import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Users, Box, Utensils, Shield } from 'lucide-react';

const ProcessSyncSimulator = () => {
  const [activeTab, setActiveTab] = useState('producer-consumer');
  const [isRunning, setIsRunning] = useState(false);
  
  // Producer-Consumer State
  const [buffer, setBuffer] = useState([]);
  const [producerCount, setProducerCount] = useState(0);
  const [consumerCount, setConsumerCount] = useState(0);
  const [mutex, setMutex] = useState(1);
  const [empty, setEmpty] = useState(5);
  const [full, setFull] = useState(0);
  const BUFFER_SIZE = 5;
  
  // Reader-Writer State
  const [readers, setReaders] = useState(0);
  const [writers, setWriters] = useState(0);
  const [sharedData, setSharedData] = useState('Initial Data');
  const [readCount, setReadCount] = useState(0);
  const [writeCount, setWriteCount] = useState(0);
  
  // Dining Philosophers State
  const [philosophers, setPhilosophers] = useState([
    { id: 0, state: 'thinking', leftFork: false, rightFork: false },
    { id: 1, state: 'thinking', leftFork: false, rightFork: false },
    { id: 2, state: 'thinking', leftFork: false, rightFork: false },
    { id: 3, state: 'thinking', leftFork: false, rightFork: false },
    { id: 4, state: 'thinking', leftFork: false, rightFork: false }
  ]);
  const [forks, setForks] = useState([true, true, true, true, true]);
  
  // Banker's Algorithm State
  const [numResources, setNumResources] = useState(3);
  const [numProcesses, setNumProcesses] = useState(0);
  const [allocation, setAllocation] = useState([]);
  const [maximum, setMaximum] = useState([]);
  const [available, setAvailable] = useState([7, 5, 3]); // Default available resources
  const [need, setNeed] = useState([]);
  const [safeSequence, setSafeSequence] = useState([]);
  const [requestProcess, setRequestProcess] = useState(0);
  const [requestResources, setRequestResources] = useState([]);
  const [isSafeState, setIsSafeState] = useState(true);
  const [bankerMessage, setBankerMessage] = useState('');
  
  const animationRef = useRef(null);

  // Producer-Consumer Logic
  const produce = () => {
    if (empty > 0 && mutex === 1) {
      setMutex(0);
      setTimeout(() => {
        const item = Math.floor(Math.random() * 100);
        setBuffer(prev => [...prev, item]);
        setEmpty(prev => prev - 1);
        setFull(prev => prev + 1);
        setProducerCount(prev => prev + 1);
        setMutex(1);
      }, 300);
    }
  };

  const consume = () => {
    if (full > 0 && mutex === 1) {
      setMutex(0);
      setTimeout(() => {
        setBuffer(prev => prev.slice(1));
        setFull(prev => prev - 1);
        setEmpty(prev => prev + 1);
        setConsumerCount(prev => prev + 1);
        setMutex(1);
      }, 300);
    }
  };

  // Reader-Writer Logic
  const startReading = () => {
    setReaders(prev => prev + 1);
    setReadCount(prev => prev + 1);
    setTimeout(() => {
      setReaders(prev => prev - 1);
    }, 1500);
  };

  const startWriting = () => {
    if (readers === 0 && writers === 0) {
      setWriters(1);
      setTimeout(() => {
        setSharedData(`Data updated at ${new Date().toLocaleTimeString()}`);
        setWriteCount(prev => prev + 1);
        setWriters(0);
      }, 2000);
    }
  };

  // Dining Philosophers Logic
  const tryEat = (philosopherId) => {
    const leftFork = philosopherId;
    const rightFork = (philosopherId + 1) % 5;
    
    if (forks[leftFork] && forks[rightFork]) {
      const newForks = [...forks];
      newForks[leftFork] = false;
      newForks[rightFork] = false;
      setForks(newForks);
      
      setPhilosophers(prev => prev.map(p => 
        p.id === philosopherId 
          ? { ...p, state: 'eating', leftFork: true, rightFork: true }
          : p
      ));
      
      setTimeout(() => {
        const releasedForks = [...newForks];
        releasedForks[leftFork] = true;
        releasedForks[rightFork] = true;
        setForks(releasedForks);
        
        setPhilosophers(prev => prev.map(p => 
          p.id === philosopherId 
            ? { ...p, state: 'thinking', leftFork: false, rightFork: false }
            : p
        ));
      }, 2000);
    }
  };

  // Banker's Algorithm Logic
  const calculateNeed = () => {
    const newNeed = [];
    for (let i = 0; i < maximum.length; i++) {
      const processNeed = [];
      for (let j = 0; j < numResources; j++) {
        processNeed.push(maximum[i][j] - allocation[i][j]);
      }
      newNeed.push(processNeed);
    }
    setNeed(newNeed);
    return newNeed;
  };

  const isSafeSequence = (alloc, max, avail, processes, resources) => {
    const work = [...avail];
    const finish = new Array(processes).fill(false);
    const sequence = [];
    
    let found = true;
    while (found && sequence.length < processes) {
      found = false;
      for (let i = 0; i < processes; i++) {
        if (!finish[i]) {
          let canAllocate = true;
          for (let j = 0; j < resources; j++) {
            if (max[i][j] - alloc[i][j] > work[j]) {
              canAllocate = false;
              break;
            }
          }
          
          if (canAllocate) {
            for (let j = 0; j < resources; j++) {
              work[j] += alloc[i][j];
            }
            finish[i] = true;
            sequence.push(i);
            found = true;
          }
        }
      }
    }
    
    return sequence.length === processes ? sequence : null;
  };

  const addProcess = (maxResources, allocatedResources) => {
    const newMax = [...maximum, maxResources];
    const newAlloc = [...allocation, allocatedResources];
    
    setMaximum(newMax);
    setAllocation(newAlloc);
    setNumProcesses(prev => prev + 1);
    
    // Calculate need and check if system is in safe state
    const newNeed = [];
    for (let i = 0; i < newMax.length; i++) {
      const processNeed = [];
      for (let j = 0; j < numResources; j++) {
        processNeed.push(newMax[i][j] - newAlloc[i][j]);
      }
      newNeed.push(processNeed);
    }
    setNeed(newNeed);
    
    const sequence = isSafeSequence(newAlloc, newMax, available, newMax.length, numResources);
    if (sequence) {
      setSafeSequence(sequence);
      setIsSafeState(true);
      setBankerMessage('System is in safe state');
    } else {
      setIsSafeState(false);
      setBankerMessage('System is in unsafe state');
    }
  };

  const processRequest = (processId, request) => {
    if (processId >= numProcesses) {
      setBankerMessage('Invalid process ID');
      return;
    }
    
    // Check if request is valid (not exceeding need)
    for (let i = 0; i < numResources; i++) {
      if (request[i] > need[processId][i]) {
        setBankerMessage(`Request exceeds need for resource ${i + 1}`);
        return;
      }
    }
    
    // Check if resources are available
    for (let i = 0; i < numResources; i++) {
      if (request[i] > available[i]) {
        setBankerMessage('Resources not available, process must wait');
        return;
      }
    }
    
    // Try allocating resources temporarily
    const tempAvailable = [...available];
    const tempAllocation = allocation.map(row => [...row]);
    const tempMaximum = maximum.map(row => [...row]);
    
    for (let i = 0; i < numResources; i++) {
      tempAvailable[i] -= request[i];
      tempAllocation[processId][i] += request[i];
    }
    
    // Check if system remains safe
    const sequence = isSafeSequence(tempAllocation, tempMaximum, tempAvailable, numProcesses, numResources);
    
    if (sequence) {
      setAvailable(tempAvailable);
      setAllocation(tempAllocation);
      setSafeSequence(sequence);
      setIsSafeState(true);
      setBankerMessage('Request granted! System remains safe');
      calculateNeed();
    } else {
      setBankerMessage('Request denied! Would lead to unsafe state');
    }
  };

  // Animation Loop
  useEffect(() => {
    if (isRunning) {
      animationRef.current = setInterval(() => {
        if (activeTab === 'producer-consumer') {
          if (Math.random() > 0.5) produce();
          else consume();
        } else if (activeTab === 'reader-writer') {
          if (Math.random() > 0.5) startReading();
          else startWriting();
        } else if (activeTab === 'dining-philosophers') {
          const philId = Math.floor(Math.random() * 5);
          tryEat(philId);
        }
      }, 1000);
    } else {
      clearInterval(animationRef.current);
    }
    
    return () => clearInterval(animationRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, activeTab, empty, mutex, full, readers, writers, forks]);

  const reset = () => {
    setIsRunning(false);
    
    // Reset Producer-Consumer
    setBuffer([]);
    setProducerCount(0);
    setConsumerCount(0);
    setMutex(1);
    setEmpty(5);
    setFull(0);
    
    // Reset Reader-Writer
    setReaders(0);
    setWriters(0);
    setSharedData('Initial Data');
    setReadCount(0);
    setWriteCount(0);
    
    // Reset Dining Philosophers
    setPhilosophers([
      { id: 0, state: 'thinking', leftFork: false, rightFork: false },
      { id: 1, state: 'thinking', leftFork: false, rightFork: false },
      { id: 2, state: 'thinking', leftFork: false, rightFork: false },
      { id: 3, state: 'thinking', leftFork: false, rightFork: false },
      { id: 4, state: 'thinking', leftFork: false, rightFork: false }
    ]);
    setForks([true, true, true, true, true]);
    
    // Reset Banker's Algorithm
    setAllocation([]);
    setMaximum([]);
    setNeed([]);
    setSafeSequence([]);
    setNumProcesses(0);
    setAvailable([7, 5, 3]);
    setRequestProcess(0);
    setRequestResources([]);
    setIsSafeState(true);
    setBankerMessage('');
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 overflow-auto">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 text-center bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Process Synchronization Simulator
        </h1>
        <p className="text-center text-gray-400 mb-6">Visualize classic OS synchronization problems</p>
        
        {/* Controls */}
        <div className="flex justify-center gap-4 mb-6">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all ${
              isRunning 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'bg-green-500 hover:bg-green-600'
            }`}
          >
            {isRunning ? <Pause size={20} /> : <Play size={20} />}
            {isRunning ? 'Pause' : 'Start'}
          </button>
          <button
            onClick={reset}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 rounded-lg font-semibold flex items-center gap-2 transition-all"
          >
            <RotateCcw size={20} />
            Reset
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-slate-800 p-2 rounded-lg">
          <button
            onClick={() => setActiveTab('producer-consumer')}
            className={`flex-1 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'producer-consumer' 
                ? 'bg-blue-600' 
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Box size={20} />
            Producer-Consumer
          </button>
          <button
            onClick={() => setActiveTab('reader-writer')}
            className={`flex-1 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'reader-writer' 
                ? 'bg-blue-600' 
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Users size={20} />
            Reader-Writer
          </button>
          <button
            onClick={() => setActiveTab('dining-philosophers')}
            className={`flex-1 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'dining-philosophers' 
                ? 'bg-blue-600' 
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Utensils size={20} />
            Dining Philosophers
          </button>
          <button
            onClick={() => setActiveTab('banker-algorithm')}
            className={`flex-1 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'banker-algorithm' 
                ? 'bg-blue-600' 
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Shield size={20} />
            Banker's Algorithm
          </button>
        </div>

        {/* Content */}
        <div className="bg-slate-800 rounded-lg p-6 shadow-2xl">
          {activeTab === 'producer-consumer' && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Producer-Consumer Problem</h2>
              <div className="grid grid-cols-3 gap-6 mb-6">
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Semaphores</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Mutex:</span>
                      <span className={`font-bold ${mutex === 1 ? 'text-green-400' : 'text-red-400'}`}>
                        {mutex}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Empty:</span>
                      <span className="font-bold text-blue-400">{empty}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Full:</span>
                      <span className="font-bold text-purple-400">{full}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Statistics</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Produced:</span>
                      <span className="font-bold text-green-400">{producerCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Consumed:</span>
                      <span className="font-bold text-red-400">{consumerCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>In Buffer:</span>
                      <span className="font-bold text-yellow-400">{buffer.length}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Algorithm Code</h3>
                  <pre className="text-xs overflow-auto max-h-40 bg-slate-800 p-3 rounded text-green-400">
{`// Producer
while(true) {
  item = produce_item();
  
  wait(empty);     // Wait for empty slot
  wait(mutex);     // Enter critical section
  
  buffer[in] = item;
  in = (in + 1) % BUFFER_SIZE;
  
  signal(mutex);   // Exit critical section
  signal(full);    // Signal item available
}

// Consumer
while(true) {
  wait(full);      // Wait for item
  wait(mutex);     // Enter critical section
  
  item = buffer[out];
  out = (out + 1) % BUFFER_SIZE;
  
  signal(mutex);   // Exit critical section
  signal(empty);   // Signal empty slot
  
  consume_item(item);
}`}
                  </pre>
                </div>
              </div>
              
              <div className="bg-slate-700 p-6 rounded-lg">
                <h3 className="font-semibold mb-4 text-center">Buffer (Size: {BUFFER_SIZE})</h3>
                <div className="flex gap-2 justify-center">
                  {[...Array(BUFFER_SIZE)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-16 h-16 rounded-lg flex items-center justify-center font-bold transition-all ${
                        buffer[i] !== undefined
                          ? 'bg-blue-500 scale-100'
                          : 'bg-slate-600 scale-95'
                      }`}
                    >
                      {buffer[i] !== undefined ? buffer[i] : '—'}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reader-writer' && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Reader-Writer Problem</h2>
              <div className="grid grid-cols-3 gap-6 mb-6">
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Current State</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Active Readers:</span>
                      <span className="font-bold text-blue-400">{readers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Writers:</span>
                      <span className="font-bold text-purple-400">{writers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className={`font-bold ${writers > 0 ? 'text-red-400' : readers > 0 ? 'text-blue-400' : 'text-green-400'}`}>
                        {writers > 0 ? 'Writing' : readers > 0 ? 'Reading' : 'Idle'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Statistics</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total Reads:</span>
                      <span className="font-bold text-blue-400">{readCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Writes:</span>
                      <span className="font-bold text-purple-400">{writeCount}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Algorithm Code</h3>
                  <pre className="text-xs overflow-auto max-h-40 bg-slate-800 p-3 rounded text-green-400">
{`// Reader
while(true) {
  wait(mutex);        // Protect readcount
  readcount++;
  if(readcount == 1)
    wait(wrt);        // First reader blocks writers
  signal(mutex);
  
  // Reading is performed
  read_data();
  
  wait(mutex);        // Protect readcount
  readcount--;
  if(readcount == 0)
    signal(wrt);      // Last reader unblocks writers
  signal(mutex);
}

// Writer
while(true) {
  wait(wrt);          // Request write access
  
  // Writing is performed
  write_data();
  
  signal(wrt);        // Release write access
}`}
                  </pre>
                </div>
              </div>
              
              <div className="bg-slate-700 p-6 rounded-lg">
                <h3 className="font-semibold mb-4 text-center">Shared Data</h3>
                <div className="bg-slate-600 p-4 rounded-lg text-center font-mono">
                  {sharedData}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'dining-philosophers' && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Dining Philosophers Problem</h2>
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="flex justify-center items-center">
                  <div className="relative w-96 h-96">
                    {/* Table */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-48 h-48 bg-amber-900 rounded-full border-4 border-amber-700"></div>
                    </div>
                    
                    {/* Philosophers and Forks */}
                    {philosophers.map((phil, i) => {
                      const angle = (i * 72 - 90) * Math.PI / 180;
                      const x = 150 + 130 * Math.cos(angle);
                      const y = 150 + 130 * Math.sin(angle);
                      
                      const forkAngle = ((i * 72 + 36) - 90) * Math.PI / 180;
                      const forkX = 150 + 90 * Math.cos(forkAngle);
                      const forkY = 150 + 90 * Math.sin(forkAngle);
                      
                      return (
                        <React.Fragment key={phil.id}>
                          {/* Fork */}
                          <div
                            className={`absolute w-3 h-12 rounded-full transition-all ${
                              forks[i] ? 'bg-gray-400' : 'bg-red-500'
                            }`}
                            style={{
                              left: `${forkX}px`,
                              top: `${forkY}px`,
                              transform: `translate(-50%, -50%) rotate(${i * 72}deg)`
                            }}
                          />
                          
                          {/* Philosopher */}
                          <div
                            className={`absolute w-16 h-16 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                              phil.state === 'eating' 
                                ? 'bg-green-500 scale-110' 
                                : 'bg-blue-500 scale-100'
                            }`}
                            style={{
                              left: `${x}px`,
                              top: `${y}px`,
                              transform: 'translate(-50%, -50%)'
                            }}
                          >
                            P{phil.id}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Algorithm Code</h3>
                  <pre className="text-xs overflow-auto max-h-96 bg-slate-800 p-3 rounded text-green-400">
{`// Philosopher i
while(true) {
  think();
  
  // Pick up forks (prevent deadlock)
  if(i % 2 == 0) {
    wait(fork[i]);           // Left fork
    wait(fork[(i+1) % 5]);   // Right fork
  } else {
    wait(fork[(i+1) % 5]);   // Right fork
    wait(fork[i]);           // Left fork
  }
  
  eat();
  
  // Put down forks
  signal(fork[i]);           // Left fork
  signal(fork[(i+1) % 5]);   // Right fork
}

// Alternative: Using semaphore
semaphore forks[5] = {1,1,1,1,1};
semaphore table = 4; // Max 4 can eat

while(true) {
  think();
  
  wait(table);        // Limit concurrent eaters
  wait(fork[i]);
  wait(fork[(i+1)%5]);
  
  eat();
  
  signal(fork[i]);
  signal(fork[(i+1)%5]);
  signal(table);
}`}
                  </pre>
                </div>
              </div>
              
              <div className="mt-6 bg-slate-700 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-center">Philosopher States</h3>
                <div className="flex justify-around">
                  {philosophers.map(phil => (
                    <div key={phil.id} className="text-center">
                      <div className="font-bold">P{phil.id}</div>
                      <div className={`text-sm ${phil.state === 'eating' ? 'text-green-400' : 'text-blue-400'}`}>
                        {phil.state}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'banker-algorithm' && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Banker's Algorithm</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Input Section */}
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-4">Add New Process</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Maximum Resources [R1, R2, R3]:</label>
                      <input
                        type="text"
                        placeholder="e.g., 7,5,3"
                        className="w-full p-2 bg-slate-600 rounded border border-slate-500 text-white"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            const maxRes = e.target.value.split(',').map(x => parseInt(x.trim()));
                            const allocRes = document.querySelector('input[placeholder="e.g., 0,1,0"]').value.split(',').map(x => parseInt(x.trim()));
                            if (maxRes.length === numResources && allocRes.length === numResources && 
                                !maxRes.some(isNaN) && !allocRes.some(isNaN)) {
                              addProcess(maxRes, allocRes);
                              e.target.value = '';
                              document.querySelector('input[placeholder="e.g., 0,1,0"]').value = '';
                            }
                          }
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Allocated Resources [R1, R2, R3]:</label>
                      <input
                        type="text"
                        placeholder="e.g., 0,1,0"
                        className="w-full p-2 bg-slate-600 rounded border border-slate-500 text-white"
                      />
                    </div>
                    <button
                      onClick={() => {
                        const maxInput = document.querySelector('input[placeholder="e.g., 7,5,3"]');
                        const allocInput = document.querySelector('input[placeholder="e.g., 0,1,0"]');
                        const maxRes = maxInput.value.split(',').map(x => parseInt(x.trim()));
                        const allocRes = allocInput.value.split(',').map(x => parseInt(x.trim()));
                        if (maxRes.length === numResources && allocRes.length === numResources && 
                            !maxRes.some(isNaN) && !allocRes.some(isNaN)) {
                          addProcess(maxRes, allocRes);
                          maxInput.value = '';
                          allocInput.value = '';
                        }
                      }}
                      className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-all"
                    >
                      Add Process
                    </button>
                  </div>
                </div>

                {/* Status Section */}
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h3 className="font-semibold mb-4">System Status</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Available Resources:</span>
                      <span className="font-bold text-blue-400">[{available.join(', ')}]</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Number of Processes:</span>
                      <span className="font-bold text-green-400">{numProcesses}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Safe State:</span>
                      <span className={`font-bold ${isSafeState ? 'text-green-400' : 'text-red-400'}`}>
                        {isSafeState ? 'YES' : 'NO'}
                      </span>
                    </div>
                    {safeSequence.length > 0 && (
                      <div>
                        <span>Safe Sequence:</span>
                        <div className="mt-1 font-bold text-purple-400">
                          P{safeSequence.join(' → P')}
                        </div>
                      </div>
                    )}
                    {bankerMessage && (
                      <div className="mt-2 p-2 bg-slate-600 rounded text-sm">
                        {bankerMessage}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Process Tables */}
              {numProcesses > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                  <div className="bg-slate-700 p-4 rounded-lg">
                    <h4 className="font-semibold mb-3 text-center">Allocation Matrix</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="p-1 border border-slate-600">Process</th>
                            <th className="p-1 border border-slate-600">R1</th>
                            <th className="p-1 border border-slate-600">R2</th>
                            <th className="p-1 border border-slate-600">R3</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allocation.map((alloc, i) => (
                            <tr key={i}>
                              <td className="p-1 border border-slate-600 text-center font-bold">P{i}</td>
                              {alloc.map((val, j) => (
                                <td key={j} className="p-1 border border-slate-600 text-center">{val}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-slate-700 p-4 rounded-lg">
                    <h4 className="font-semibold mb-3 text-center">Max Matrix</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="p-1 border border-slate-600">Process</th>
                            <th className="p-1 border border-slate-600">R1</th>
                            <th className="p-1 border border-slate-600">R2</th>
                            <th className="p-1 border border-slate-600">R3</th>
                          </tr>
                        </thead>
                        <tbody>
                          {maximum.map((max, i) => (
                            <tr key={i}>
                              <td className="p-1 border border-slate-600 text-center font-bold">P{i}</td>
                              {max.map((val, j) => (
                                <td key={j} className="p-1 border border-slate-600 text-center">{val}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-slate-700 p-4 rounded-lg">
                    <h4 className="font-semibold mb-3 text-center">Need Matrix</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="p-1 border border-slate-600">Process</th>
                            <th className="p-1 border border-slate-600">R1</th>
                            <th className="p-1 border border-slate-600">R2</th>
                            <th className="p-1 border border-slate-600">R3</th>
                          </tr>
                        </thead>
                        <tbody>
                          {need.map((needRow, i) => (
                            <tr key={i}>
                              <td className="p-1 border border-slate-600 text-center font-bold">P{i}</td>
                              {needRow.map((val, j) => (
                                <td key={j} className="p-1 border border-slate-600 text-center">{val}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Request Section */}
              {numProcesses > 0 && (
                <div className="bg-slate-700 p-4 rounded-lg">
                  <h4 className="font-semibold mb-3">Process Resource Request</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Process ID:</label>
                      <select
                        value={requestProcess}
                        onChange={(e) => setRequestProcess(parseInt(e.target.value))}
                        className="w-full p-2 bg-slate-600 rounded border border-slate-500 text-white"
                      >
                        {Array.from({ length: numProcesses }, (_, i) => (
                          <option key={i} value={i}>Process {i}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Request [R1, R2, R3]:</label>
                      <input
                        type="text"
                        placeholder="e.g., 1,0,2"
                        className="w-full p-2 bg-slate-600 rounded border border-slate-500 text-white"
                        value={requestResources.join(',')}
                        onChange={(e) => setRequestResources(e.target.value.split(',').map(x => parseInt(x.trim()) || 0))}
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => processRequest(requestProcess, requestResources)}
                        className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-all"
                      >
                        Request Resources
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Algorithm Code */}
              <div className="bg-slate-700 p-4 rounded-lg mt-6">
                <h4 className="font-semibold mb-3">Banker's Algorithm Code</h4>
                <pre className="bg-slate-800 p-4 rounded-lg text-xs overflow-x-auto">
                  <code className="text-gray-300">{`// Banker's Algorithm Implementation
bool isSafe(int processes[], int available[], int max[][R], int allot[][R]) {
    int need[P][R];
    
    // Calculate need matrix
    for (int i = 0; i < P; i++)
        for (int j = 0; j < R; j++)
            need[i][j] = max[i][j] - allot[i][j];
    
    bool finish[P] = {0};
    int safeSeq[P];
    int work[R];
    
    for (int i = 0; i < R; i++)
        work[i] = available[i];
    
    int count = 0;
    while (count < P) {
        bool found = false;
        for (int p = 0; p < P; p++) {
            if (finish[p] == 0) {
                int j;
                for (j = 0; j < R; j++)
                    if (need[p][j] > work[j])
                        break;
                
                if (j == R) {
                    for (int k = 0; k < R; k++)
                        work[k] += allot[p][k];
                    
                    safeSeq[count++] = p;
                    finish[p] = 1;
                    found = true;
                }
            }
        }
        if (found == false) {
            return false; // System is not in safe state
        }
    }
    return true; // System is in safe state
}`}
                  </code>
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Detailed Explanation */}
        <div className="mt-6 bg-slate-800 rounded-lg p-6">
          <h3 className="text-xl font-bold mb-4">Detailed Analysis</h3>
          {activeTab === 'producer-consumer' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-blue-400 mb-2">Problem Description</h4>
                <p className="text-gray-300">
                  The Producer-Consumer problem is a classic synchronization problem where producers generate data 
                  and place it in a shared buffer, while consumers remove data from the buffer. The challenge is 
                  to ensure that producers don't add data to a full buffer and consumers don't remove data from an empty buffer.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-green-400 mb-2">Key Concepts</h4>
                <ul className="text-gray-300 list-disc list-inside space-y-1">
                  <li><strong>Semaphore 'empty':</strong> Counts empty slots in buffer (initially BUFFER_SIZE)</li>
                  <li><strong>Semaphore 'full':</strong> Counts filled slots in buffer (initially 0)</li>
                  <li><strong>Semaphore 'mutex':</strong> Provides mutual exclusion for buffer access</li>
                  <li><strong>Bounded Buffer:</strong> Fixed-size buffer prevents infinite memory usage</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-purple-400 mb-2">Synchronization Rules</h4>
                <ul className="text-gray-300 list-disc list-inside space-y-1">
                  <li>Producer waits on 'empty' before producing (ensures buffer not full)</li>
                  <li>Consumer waits on 'full' before consuming (ensures buffer not empty)</li>
                  <li>Both acquire 'mutex' for critical section access</li>
                  <li>Producer signals 'full', Consumer signals 'empty'</li>
                </ul>
              </div>
            </div>
          )}
          {activeTab === 'reader-writer' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-blue-400 mb-2">Problem Description</h4>
                <p className="text-gray-300">
                  The Reader-Writer problem involves multiple processes accessing a shared resource where some processes 
                  (readers) only read the data while others (writers) modify it. Multiple readers can access simultaneously, 
                  but writers need exclusive access to prevent data inconsistency.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-green-400 mb-2">Key Concepts</h4>
                <ul className="text-gray-300 list-disc list-inside space-y-1">
                  <li><strong>Read-Read:</strong> Multiple readers can access simultaneously (no conflict)</li>
                  <li><strong>Read-Write:</strong> Conflict - data may be inconsistent if read during write</li>
                  <li><strong>Write-Write:</strong> Conflict - concurrent writes lead to data corruption</li>
                  <li><strong>Reader Priority:</strong> This implementation gives readers priority over writers</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-purple-400 mb-2">Synchronization Mechanisms</h4>
                <ul className="text-gray-300 list-disc list-inside space-y-1">
                  <li><strong>readcount:</strong> Tracks number of active readers</li>
                  <li><strong>mutex:</strong> Protects readcount variable</li>
                  <li><strong>wrt:</strong> Semaphore for writer access control</li>
                  <li><strong>First reader blocks writers, last reader unblocks them</strong></li>
                </ul>
              </div>
            </div>
          )}
          {activeTab === 'dining-philosophers' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-blue-400 mb-2">Problem Description</h4>
                <p className="text-gray-300">
                  Five philosophers sit around a circular table with five forks. Each philosopher alternates between 
                  thinking and eating. To eat, a philosopher needs both adjacent forks. This creates potential for 
                  deadlock if all philosophers pick up their left fork simultaneously.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-green-400 mb-2">Deadlock Conditions</h4>
                <ul className="text-gray-300 list-disc list-inside space-y-1">
                  <li><strong>Mutual Exclusion:</strong> Forks can only be held by one philosopher</li>
                  <li><strong>Hold and Wait:</strong> Philosophers hold one fork while waiting for another</li>
                  <li><strong>No Preemption:</strong> Forks cannot be forcibly taken away</li>
                  <li><strong>Circular Wait:</strong> Each philosopher waits for the next one's fork</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-purple-400 mb-2">Deadlock Prevention Solutions</h4>
                <ul className="text-gray-300 list-disc list-inside space-y-1">
                  <li><strong>Asymmetric Solution:</strong> Odd philosophers pick right fork first</li>
                  <li><strong>Resource Ordering:</strong> Always acquire lower-numbered fork first</li>
                  <li><strong>Semaphore Limit:</strong> Allow max N-1 philosophers to eat simultaneously</li>
                  <li><strong>Timeout:</strong> Release forks if can't acquire both within time limit</li>
                </ul>
              </div>
            </div>
          )}
          {activeTab === 'banker-algorithm' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-blue-400 mb-2">Problem Description</h4>
                <p className="text-gray-300">
                  The Banker's Algorithm is a deadlock avoidance algorithm used in operating systems to prevent 
                  deadlock by ensuring that the system never enters an unsafe state. It simulates the allocation 
                  of predetermined maximum possible amounts of all resources, and then makes a "safe-state" check 
                  to test for possible deadlock conditions for all other pending activities.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-green-400 mb-2">Key Concepts</h4>
                <ul className="text-gray-300 list-disc list-inside space-y-1">
                  <li><strong>Available:</strong> Vector showing the number of available resources of each type</li>
                  <li><strong>Max:</strong> Matrix defining the maximum demand of each process</li>
                  <li><strong>Allocation:</strong> Matrix defining the number of resources currently allocated to each process</li>
                  <li><strong>Need:</strong> Matrix defining the remaining resource need of each process (Max - Allocation)</li>
                  <li><strong>Safe State:</strong> A state where it's possible to allocate resources to every process in some order and avoid deadlock</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-purple-400 mb-2">Safety Algorithm</h4>
                <ul className="text-gray-300 list-disc list-inside space-y-1">
                  <li>Initialize Work = Available and Finish[i] = false for all processes</li>
                  <li>Find a process i such that Finish[i] = false and Need[i] ≤ Work</li>
                  <li>If found, set Work = Work + Allocation[i] and Finish[i] = true</li>
                  <li>Repeat until all processes are finished or no such process exists</li>
                  <li>If all Finish[i] = true, then the state is safe</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProcessSyncSimulator;