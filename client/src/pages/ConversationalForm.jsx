import React, { useState } from 'react';
// --- FIREBASE IMPORTS ---
// Make sure this path to your firebase.js file is correct!
import { db, auth } from '../firebase'; 
import { collection, addDoc, serverTimestamp } from "firebase/firestore"; 

// --- YOUR QUESTIONS ---
const questions = [
  { id: 'q1', text: 'Which food provider do you prefer?', name: 'service', options: ['Restaurant', 'Grocery Store', 'Food Bank'], },
  { id: 'q2', text: 'What is your mode of transportation?', name: 'transport', options: ['Motor Vehicle', 'Public Transportation', 'Bike', 'Walking'], },
  { id: 'q3', text: 'Any dietary preferences? (e.g., vegan)', name: 'dietary', type: 'text', placeholder: 'Type your answer...', },
  { id: 'q4', text: 'What is your current location (zip code)?', name: 'zipCode', type: 'text', placeholder: 'Enter zip code...', },
];

function ConversationalForm() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [inputValue, setInputValue] = useState('');
  
  // Note: Added state for loading status
  const [isLoading, setIsLoading] = useState(false); 

  const currentQuestion = questions[currentQuestionIndex];

  // --- Handlers for input logic (unchanged) ---
  const handleOptionClick = (option) => {
    const newAnswers = { ...answers, [currentQuestion.name]: option };
    setAnswers(newAnswers);
    goToNextQuestion(newAnswers);
  };

  const handleTextSubmit = (event) => {
    event.preventDefault();
    if (inputValue.trim() === '') return; 
    const newAnswers = { ...answers, [currentQuestion.name]: inputValue };
    setAnswers(newAnswers);
    setInputValue(''); 
    goToNextQuestion(newAnswers);
  };

  // --- 🚀 LOGIC TO SAVE TO FIREBASE ---
  const goToNextQuestion = async (currentAnswers) => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // We are on the last question, so finish
      setIsFinished(true);
      setIsLoading(true);

      if (!auth.currentUser) {
        console.error("ERROR: User is not authenticated. Cannot save answers.");
        setIsLoading(false);
        return;
      }
      
      try {
        const docRef = await addDoc(collection(db, "user_answers"), {
          ...currentAnswers, // The four metrics
          userId: auth.currentUser.uid, // <-- CRUCIAL: Links answers to the user
          timestamp: serverTimestamp() // <-- CRUCIAL: Used to retrieve the latest answers later
        });
        console.log("Answers saved to Firestore with ID:", docRef.id);
      } catch (e) {
        console.error("Error saving document to Firestore:", e);
      }
      
      setIsLoading(false);
    }
  };

  // --- THE JSX (with green accents) ---
  return (
    <div className="flex justify-center items-center min-h-screen relative overflow-hidden p-4">
      <div
        className="card w-full max-w-lg bg-base-100 shadow-xl z-0 animate-slideIn"
        key={currentQuestionIndex}
      >
        <div className="card-body items-center text-center">
          
          {/* --- Finished State --- */}
          {isFinished ? (
            <div className="text-center p-8">
              <h2 className="text-3xl font-bold text-success">All done!</h2>
              <p className="py-4 text-lg">
                {isLoading ? "Saving your preferences..." : "Preferences saved!"}
              </p>
              {isLoading && <span className="loading loading-spinner loading-lg text-success"></span>}
            </div>
          ) : (
            
            // --- Active Question State (unchanged) ---
            <>
              <h2 className="card-title text-2xl justify-center mb-6">
                {currentQuestion.text}
              </h2>
              {currentQuestion.type === 'text' ? (
                <form
                  onSubmit={handleTextSubmit}
                  className="form-control w-full max-w-md flex flex-row gap-2"
                >
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={currentQuestion.placeholder || "Type your answer..."}
                    className="input input-bordered input-success w-full rounded-full"
                    autoFocus
                  />
                  <button type="submit" className="btn btn-success btn-circle">
                    →
                  </button>
                </form>
              ) : (
                <div className="flex flex-col gap-3">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option}
                      className="btn btn-success btn-wide" 
                      onClick={() => handleOptionClick(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ConversationalForm;