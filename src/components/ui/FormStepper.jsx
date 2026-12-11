export default function FormStepper({ steps, currentStep }) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between gap-2">
        {steps.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isDone = stepNumber < currentStep;
          return (
            <div key={label} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${
                    isDone
                      ? "border-green-500 bg-green-500 text-white"
                      : isActive
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300 bg-white text-gray-500"
                  }`}
                  aria-current={isActive ? "step" : undefined}
                >
                  {isDone ? "?" : stepNumber}
                </div>
                <span className={`mt-2 text-center text-xs font-medium ${isActive ? "text-blue-700" : isDone ? "text-green-700" : "text-gray-500"}`}>
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`mx-2 mb-6 h-1 flex-1 rounded ${isDone ? "bg-green-400" : "bg-gray-200"}`} />
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-center text-xs text-gray-500">Paso {currentStep} de {steps.length}</p>
    </div>
  );
}
