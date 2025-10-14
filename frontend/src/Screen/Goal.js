import React, { useState } from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';

function Goal() {
  const [ingredientInput, setIngredientInput] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [descriptionInput, setDescriptionInput] = useState('');
  const [priorityInput, setPriorityInput] = useState('');
  const [timeInput, setTimeInput] = useState('');
  const statusFlow = ['Not Started', 'In Progress', 'Completed'];


  const addIngredient = () => {
    if (ingredientInput.trim()) {
      setIngredients([
        ...ingredients,
        {
          name: ingredientInput.trim(),
          description: descriptionInput.trim(),
          priority: priorityInput || 'Medium', 
          timeToDo: timeInput || 'Not Set', 
          status: 'Not Started',
          created: new Date(),
        },
      ]);
      setIngredientInput('');
      setDescriptionInput('');
      setPriorityInput('');
      setTimeInput('');
    }
  };
  
  const updateStatus = (index, direction) => {
    const updated = [...ingredients];
    const currentStatus = updated[index].status;
    const currentIndex = statusFlow.indexOf(currentStatus);
    const newIndex = currentIndex + direction;

    if (newIndex >= 0 && newIndex < statusFlow.length) {
      updated[index].status = statusFlow[newIndex];
      setIngredients(updated);
    }
  };

  const getProgressMessage = () => {
    const total = ingredients.length;
    const completed = ingredients.filter(i => i.status === 'Completed').length;
    if (completed === 0) return "Let's make your happiness meal!";
    if (completed < total / 2) return "You're on your way!";
    if (completed < total) return "Almost there!";
    return "Your recipe of happiness is complete!";
  };

  const [imageTheme, setImageTheme] = useState('cake'); // default theme


  const getProgressImage = () => {
    const total = ingredients.length;
    const completed = ingredients.filter(i => i.status === 'Completed').length;
  
    let imageFolder = `/${imageTheme}`; // e.g., "/cake", "/plant"
    let imagePrefix = `${imageTheme}`;  // e.g., "cake", "plant"
  
    if (completed === total) return `${imageFolder}/${imagePrefix}-third.png`;
    if (completed >= total / 2) return `${imageFolder}/${imagePrefix}-second.png`;
    return `${imageFolder}/${imagePrefix}-first.png`; // includes 0 completed
  };
  
  

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    const itemIndex = e.dataTransfer.getData('text/plain');
    const updated = [...ingredients];
    updated[itemIndex].status = newStatus;
    setIngredients(updated);
  };
  
  const handleDragStart = (e, index) => {
    e.dataTransfer.setData('text/plain', index);
  };
  
  const sectionStyle = {
    flex: 1,
    padding: '10px',
    borderRadius: '6px',
    height: '55vh',
    overflow: 'scroll',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    width: 280
    // border: '1px solid #e0e0e0',
  };

  const renderTasksByStatus = (status) => (

    <div>
      <h4 style={{ textAlign: 'center', fontSize: '16px', marginBottom: '10px' }}>{status}</h4>
      <div
        style={sectionStyle}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => handleDrop(e, status)}
      >
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {ingredients
            .filter((item) => item.status === status)
            .map((item, index) => (
              <li
                key={index}
                draggable
                onDragStart={(e) => handleDragStart(e, ingredients.indexOf(item))}
                style={{
                  display: 'flex',
                  // justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 10,
                  height: 60,
                  marginBottom: '8px',
                  // border: '1px solid #ddd',
                  borderRadius: '4px',
                  backgroundColor: '#fff',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  cursor: 'grab',
                }}
              >
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 'bold' }}>{item.name}</p>
                  {item.description && (
                    <p style={{ margin: 0, fontSize: '12px', color: '#555' }}>{item.description}</p>
                  )}
                  {(item.priority || item.timeToDo) && (
                  <div style={{ fontSize: 12, color: '#888' }}>
                    {item.priority && <span style={{fontSize: 12}}>{item.priority}</span>}
                    {item.priority && item.timeToDo && ' | '}
                    {item.timeToDo && <span style={{fontSize: 12}}>{item.timeToDo}</span>}
                  </div>
                )}
                </div>


                <div style={{ display: 'flex', flexDirection: 'column', marginLeft: '10px' }}>
                  <button
                    onClick={() => updateStatus(ingredients.indexOf(item), -1)}
                    disabled={item.status === 'Not Started'}
                    style={buttonStyle(item.status === 'Not Started')}
                  >
                  🔄
                  </button>
                  <button
                    onClick={() => updateStatus(ingredients.indexOf(item), 1)}
                    disabled={item.status === 'Completed'}
                    style={buttonStyle(item.status === 'Completed')}
                  >
                    {item.status === 'Not Started' ? (
                      <div>▶️</div>
                    ) : item.status === 'In Progress' ? (
                      <div>✅</div>
                    ) : (
                      <div>✅</div>
                    )}
                  </button>
                </div>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
  
  const buttonStyle = (disabled) => ({
    // padding: '6px 10px',
    backgroundColor: 'transparent',
    color: '#fff',
    fontSize: '14px',
    // border: 'none',
    borderRadius: 0,
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.4 : 1,
    // transition: 'opacity 0.2s',
  });

  const happinessMealsByDay = [
    {
      date: '2025-05-10',
      tasks: [
        { name: 'Stretching', completed: true },
        { name: 'Drink lemon water', completed: false },
      ],
    },
    {
      date: '2025-05-11',
      tasks: [
        { name: 'Walk in nature', completed: true },
        { name: 'Read 10 pages', completed: true },
      ],
    },
    {
      date: '2025-05-12',
      tasks: [
        { name: 'No phone after 9PM', completed: true },
      ],
    },
    {
      date: '2025-05-13',
      tasks: [
        { name: 'Workout', completed: false },
        { name: 'Eat healthy', completed: false },
      ],
    },
    {
      date: '2025-05-14',
      tasks: [
        { name: 'Stretching', completed: true },
        { name: 'Meditation', completed: true },
      ],
    },
    {
      date: '2025-05-15',
      tasks: [
        { name: 'Morning Run', completed: true },
        { name: 'Meditation', completed: true },
        { name: 'No social media', completed: false },
      ],
    },
    {
      date: '2025-05-16',
      tasks: [
        { name: 'Stretching', completed: true },
        { name: 'Water 2L', completed: true },
      ],
    },
    {
      date: '2025-05-17',
      tasks: [
        { name: 'Write Journal', completed: false },
        { name: 'Sleep by 10PM', completed: false },
      ],
    },
    {
      date: '2025-05-18',
      tasks: [
        { name: 'Sunshine walk', completed: true },
      ],
    },
    {
      date: '2025-05-19',
      tasks: [
        { name: 'Read book', completed: true },
        { name: 'Hydrate', completed: false },
      ],
    },
  ];
  
  const getMealsFromTasks = () => {
    // Hardcoded Meals
    const hardcodedMeals = happinessMealsByDay.map((meal) => {
      const completed = meal.tasks.filter(t => t.completed).length;
      const percentage = Math.round((completed / meal.tasks.length) * 100);
      return {
        ...meal,
        completed,
        percentage,
        mood: getMoodEmoji(percentage),
        isHardcoded: true,
      };
    });
  
    // Generated Meals from Ingredients
    const grouped = {};
    ingredients.forEach((task) => {
      const dateStr = new Date(task.created).toISOString().split('T')[0];
      if (!grouped[dateStr]) grouped[dateStr] = [];
      grouped[dateStr].push(task);
    });
  
    const generatedMeals = Object.entries(grouped).map(([dateStr, tasks]) => {
      const completed = tasks.filter(t => t.status === 'Completed').length;
      const percentage = Math.round((completed / tasks.length) * 100);
      return {
        date: dateStr,
        tasks,
        completed,
        percentage,
        mood: getMoodEmoji(percentage),
        isHardcoded: false,
      };
    });
  
    // Combine both
    const combinedMeals = [...hardcodedMeals, ...generatedMeals];
  
    // Remove duplicates by date (generated overrides hardcoded if same date)
    const dedupedByDate = Object.values(
      combinedMeals.reduce((acc, meal) => {
        acc[meal.date] = meal; // override if same date
        return acc;
      }, {})
    );
  
    // Sort newest first and keep only latest 7
    return dedupedByDate
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);
  };

  const getMoodEmoji = (percent) => {
    if (percent === 100) return '🌟';
    if (percent >= 75) return '😊';
    if (percent >= 50) return '🙂';
    if (percent >= 25) return '😐';
    return '😴';
  };

  return (
    <div style={{ display: 'flex', height: '100vh'}}>
      {/*===LEFT SECTION===*/}
      <div style={{
        flex: 1,
        // maxWidth: '300px',
        // backgroundColor: '#f0f4f8',
        padding: '20px',
        borderRight: '1px solid #ddd',
        overflowY: 'auto',
        // backgroundColor: 'red',
        marginLeft: 50,
        height: '100%',
       
      }}>
        <h2 style={{ fontSize: '18px', marginBottom: '10px' }}>🍱 Happiness Meals</h2>
        <p style={{ fontSize: '12px', color: '#555', marginBottom: '20px' }}>
          Reflect on your happiness progress in the past 7 days.
        </p>
        <div style={{ height: '80%', backgroundColor: '',  overflow: 'scroll', }}>
          {getMealsFromTasks().map((meal, index) => (
            <div key={index} style={{
              marginBottom: '20px',
              padding: '10px',
              backgroundColor: '#fff',
              borderRadius: '4px',
              
              boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ margin: 0, fontWeight: 'bold', fontSize: '14px' }}>{meal.date}</p>
                <span style={{ fontSize: '18px' }}>{meal.mood}</span>
              </div>
              <p style={{ fontSize: '12px', color: '#777' }}>
                {meal.completed} of {meal.tasks.length} ingredients completed
              </p>
              <div style={{
                height: '8px',
                width: '100%',
                backgroundColor: '#eee',
                borderRadius: '4px',
                marginTop: '6px',
                overflow: 'hidden',
              }}>
                <div style={{
                  width: `${meal.percentage}%`,
                  backgroundColor: meal.percentage === 100 ? '#4caf50' : '#2196f3',
                  height: '100%',
                }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      
     {/*===RIGHT SECTION===*/}
      <div style={{ 
          flex: 1,
          maxWidth: '900px',
          margin: '0 auto',
          padding: '20px',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          // fontFamily: 'Segoe UI, sans-serif',
          // border: '1px solid #eaeaea',
        }}
      >
        <div style={{ display: 'flex',  height: ''}}>
          <div style={{ backgroundColor: '', flex: 2}}>
            <h1 style={{ textAlign: 'center', fontSize: '26px', marginBottom: '6px' }}>
              Recipe of Happiness 🧁
            </h1>
            <p style={{ textAlign: 'center', fontSize: '14px', color: '#666', marginBottom: '20px' }}>
              Design your own happiness. Drag. Drop. Done.
            </p>
            {/*====INPUT===*/}
            {/*Topic Input */}
            <input
              type="text"
              placeholder="Add ingredient e.g., A morning run"
              value={ingredientInput}
              onChange={(e) => setIngredientInput(e.target.value)}
              style={{
                width: '100%',
                marginBottom: 10,
                height: 30,
                fontFamily: 'Roboto Mono',
                fontSize: 14
              }}
            />
            <div style={{ display: 'flex', height: 75}}>

            {/* Description Input */}
              <div style={{ flex: 1, backgroundColor: '',}}>
                <input
                  type="text"
                  placeholder="Ingredient description ..."
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  style={{ 
                    width: '100%',
                    padding: 10,
                    fontFamily: 'Roboto Mono',
                    fontSize: 14,
                    height: '100%'
                  }}
                />
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginRight: 20}}>
                {/* Priority Level */}
                {/* <p style={{ marginBottom: 0, fontSize: 14, marginLeft: 10}}>Priority</p> */}
                <div style={{ display: 'flex', gap: '', marginLeft: 20, backgroundColor: '', }}>
                  {['Must', 'Ok', 'Optional'].map((priority) => (
                    <div style={{ backgroundColor: '', width: 90 }}>
                      <div
                        key={priority}
                        onClick={() => setPriorityInput(priority)}
                        style={{
                          backgroundColor: priorityInput === priority ? 'blue' : '#ccc',
                          color: priorityInput === priority ? 'white' : 'black',
                          cursor: 'pointer',
                          width: 20,
                          height: 20,
                          borderRadius: 20,
                        }}
                      />
                      <p style={{ marginBottom: 0, fontSize: 12}}>{priority}</p>
                    </div>
                  ))}
                </div>

                {/* Time to Do */}
                {/* <p style={{ marginBottom: 0, fontSize: 14, marginLeft: 10}}>Time</p> */}
                <div style={{ display: 'flex', gap: '', marginLeft: 20, backgroundColor: '',flexWrap: 'wrap' }}>
                {['Day', 'Night','Anytime'].map((time) => (
                    <div style={{ backgroundColor: '', width: 90}}>
                      <div
                        key={time}
                        onClick={() => setTimeInput(time)}
                        style={{
                          backgroundColor: timeInput === time ? 'blue' : '#ccc',
                          color:timeInput === time ? 'white' : 'black',
                          cursor: 'pointer',
                          width: 20,
                          height: 20,
                          borderRadius: 20,
                        }}
                      />
                      <p style={{ marginBottom: 0, fontSize: 12}}>{time}</p>
                    </div>
                  ))}
                </div>
                
              </div>
            </div>
              <button
              onClick={addIngredient}
              style={{
                // padding: '10px 16px',
                // backgroundColor: 'white',
                // border: 'none',
                borderRadius: 0,
                // color: '#fff',
                fontSize: '14px',
                fontWeight: 'normal',
                cursor: 'pointer',
                fontFamily: 'Roboto Mono',
                marginTop: 10
              }}
            >
              add
            </button>
          </div>

          {/* Progress */}
          <div style={{ backgroundColor: '', flex: 1, height: 190, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ backgroundColor: '', marginTop: 30}}>
              <img src={getProgressImage()} alt="meal progress" style={{ width: '200px', height: '150px', objectFit: 'contain' }} />
            </div>
            
            <div style={{ }}>
              <select style={{ 
                position: 'absolute', right: 20, top: 100,
                backgroundColor: '#fff', border: '1px solid #ccc', padding: 2
                // appearance: 'none',
                // // WebkitAppearance: 'none',
                // // MozAppearance: 'none',
              
              }}
                onChange={(e) => setImageTheme(e.target.value)} value={imageTheme}>
                <option value="cake">Cake</option>
                <option value="burger">Burger</option>
                <option value="ramen">Ramen</option>
                <option value="pizza">Pizza</option>
                <option value="taco">Taco</option>
              </select>
              <p style={{ marginBottom: 0, fontSize: '12px'}}>{getProgressMessage()}</p>
            </div>
          </div>
                  
        </div>

        {/* Status Columns */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
          {renderTasksByStatus('Not Started')}
          {renderTasksByStatus('In Progress')}
          {renderTasksByStatus('Completed')}
        </div>
      </div>
    </div>
  );
}

export default Goal;
