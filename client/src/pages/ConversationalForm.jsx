import React, { useState } from 'react';

//  FIREBASE IMPORTS

import { db } from '../firebase';
import { collection, addDoc } from "firebase/firestore";

// QUESTIONS

const questions = [
  {
    id: 'q1',
    text: 'Which food provider do you prefer?',
    name: 'service',
    options: ['Restaurant', 'Grocery Store', 'Food Bank'],
  },
  {
    id: 'q2',
    text: 'What is your mode of transportation?',
    name: 'transport',
    options: ['Motor Vehicle', 'Public Transportation', 'Bike', 'Walking'],
  },
  {
    id: 'q3',
    text: 'Any dietary preferences? (e.g., vegan)',
    name: 'dietary',
    type: 'text', // This will show a text input
    placeholder: 'Type your answer...',
  },
  {
    id: 'q4',
    text: 'What is your current location (zip code)?',
    name: 'zipCode',
    type: 'text',
    placeholder: 'Enter zip code...',
  },
];



function ConversationalForm() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const currentQuestion = questions[currentQuestionIndex];

  //  Logic for Button Clicks 
  const handleOptionClick = (option) => {
    const newAnswers = { ...answers, [currentQuestion.name]: option };
    setAnswers(newAnswers);
    goToNextQuestion(newAnswers);
  };

  //  Logic for Text Input 
  const handleTextSubmit = (event) => {
    event.preventDefault();
    if (inputValue.trim() === '') return; 
    
    const newAnswers = { ...answers, [currentQuestion.name]: inputValue };
    setAnswers(newAnswers);
    setInputValue(''); 
    goToNextQuestion(newAnswers);
  };

  // --- 4. LOGIC TO SAVE TO FIREBASE ---
  const goToNextQuestion = async (currentAnswers) => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setIsFinished(true);
      console.log('Final Answers:', currentAnswers);
      
      try {
        const docRef = await addDoc(collection(db, "results"), currentAnswers);
        console.log("Document saved with ID: ", docRef.id);
      } catch (e) {
        console.error("Error adding document: ", e);
      }
    }
  };

  // THE JSX (WHAT RENDERS) 
  return (
    <div className="flex justify-center items-center min-h-screen relative overflow-hidden p-4">

      {/* --- The Questionnaire Card --- */}
      <div
        className="card w-full max-w-lg bg-base-100 shadow-xl z-0 animate-slideIn"
        key={currentQuestionIndex}
      >
        <div className="card-body items-center text-center">
          
          {/* --- Finished State --- */}
          {isFinished ? (
            <div className="text-center p-8">
              {/* Changed text-primary to text-success */}
              <h2 className="text-3xl font-bold text-success">All done!</h2>
              <p className="py-4 text-lg">
                We're finding the best places for you.
              </p>
              {/* Changed text-primary to text-success */}
              <span className="loading loading-spinner loading-lg text-success"></span>
            </div>
          ) : (
            
            // --- Active Question State ---
            <>
              <h2 className="card-title text-2xl justify-center mb-6">
                {currentQuestion.text}
              </h2>

              {currentQuestion.type === 'text' ? (
                
                // --- Text Input Form ---
                <form
                  onSubmit={handleTextSubmit}
                  className="form-control w-full max-w-md flex flex-row gap-2"
                >
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={currentQuestion.placeholder || "Type your answer..."}
                    // Changed input-primary to input-success
                    className="input input-bordered input-success w-full rounded-full"
                    autoFocus
                  />
                  {/* Changed btn-primary to btn-success */}
                  <button type="submit" className="btn btn-success btn-circle">
                    →
                  </button>
                </form>
              ) : (
                
                // --- Button Options ---
                <div className="flex flex-col gap-3">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option}
                      // Changed btn-primary to btn-success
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