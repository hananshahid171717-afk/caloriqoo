import { useRef, useState, type CSSProperties } from "react";

type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";
type GoalType = "Lose Weight" | "Maintain Weight" | "Gain Weight";
type GenderType = "Male" | "Female";
type ActivityType =
  | "Sedentary"
  | "Light"
  | "Moderate"
  | "Active"
  | "Very Active";

type FoodItem = {
  id: number;
  meal: MealType;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type FoodDatabaseItem = {
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  note: string;
};

type Feedback = {
  key: string;
  message: string;
  style: CSSProperties;
};

const BRAND_GREEN = "#55b938";
const BRAND_ORANGE = "#f97316";
const BRAND_DARK = "#202733";
const BRAND_LIGHT = "#f6f8fa";

const meals: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];

const foodDatabase: FoodDatabaseItem[] = [
  {
    name: "Egg",
    serving: "1 large egg, about 50g",
    calories: 72,
    protein: 6.3,
    carbs: 0.4,
    fat: 4.8,
    note: "Good protein source, low carbs, moderate fat.",
  },
  {
    name: "Chicken Breast",
    serving: "100g cooked",
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    note: "Very high protein and low fat. Good for cutting.",
  },
  {
    name: "White Rice",
    serving: "100g cooked",
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
    note: "Mainly carbs. Good for energy before or after training.",
  },
  {
    name: "Banana",
    serving: "1 medium banana",
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.3,
    note: "Good quick carb source and easy snack.",
  },
  {
    name: "Salmon",
    serving: "100g cooked",
    calories: 206,
    protein: 22,
    carbs: 0,
    fat: 12,
    note: "High protein and healthy fats. More calories than chicken.",
  },
  {
    name: "Oats",
    serving: "50g dry oats",
    calories: 190,
    protein: 6.5,
    carbs: 33,
    fat: 3.5,
    note: "Good breakfast carb source. Keeps you full.",
  },
  {
    name: "Greek Yogurt",
    serving: "100g",
    calories: 59,
    protein: 10,
    carbs: 3.6,
    fat: 0.4,
    note: "High protein and low calorie. Good snack for cutting.",
  },
];

export default function App() {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [meal, setMeal] = useState<MealType>("Breakfast");

  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [search, setSearch] = useState("");

  const [aiOpen, setAiOpen] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");

  const [age, setAge] = useState("20");
  const [gender, setGender] = useState<GenderType>("Male");
  const [height, setHeight] = useState("182");
  const [weight, setWeight] = useState("79");
  const [activity, setActivity] = useState<ActivityType>("Moderate");
  const [goal, setGoal] = useState<GoalType>("Maintain Weight");

  const [useCustomTarget, setUseCustomTarget] = useState(false);
  const [customTarget, setCustomTarget] = useState("2200");
  const [hiddenFeedbackKey, setHiddenFeedbackKey] = useState("");

  const totalCalories = foods.reduce((sum, food) => sum + food.calories, 0);
  const totalProtein = foods.reduce((sum, food) => sum + food.protein, 0);
  const totalCarbs = foods.reduce((sum, food) => sum + food.carbs, 0);
  const totalFat = foods.reduce((sum, food) => sum + food.fat, 0);

  const maintenanceCalories = calculateMaintenanceCalories({
    age: Number(age),
    gender,
    height: Number(height),
    weight: Number(weight),
    activity,
  });

  const calculatedTarget = calculateCalorieTarget({
    age: Number(age),
    gender,
    height: Number(height),
    weight: Number(weight),
    activity,
    goal,
  });

  const calorieTarget = useCustomTarget
    ? positiveNumber(customTarget)
    : calculatedTarget;

  const remainingCalories = calorieTarget - totalCalories;

  const targetFeedback = getTargetFeedback(calorieTarget, maintenanceCalories);

  const searchedDatabaseFoods = foodDatabase.filter((food) =>
    food.name.toLowerCase().includes(search.toLowerCase())
  );

  const usedMeals = meals.filter((mealName) =>
    foods.some((food) => food.meal === mealName)
  );

  function cleanPositiveInput(value: string) {
    return value.replaceAll("-", "");
  }

  function positiveNumber(value: string) {
    const number = Number(value);
    if (!number || number < 0) return 0;
    return number;
  }

  function selectFood(food: FoodDatabaseItem) {
    setName(food.name);
    setCalories(String(food.calories));
    setProtein(String(food.protein));
    setCarbs(String(food.carbs));
    setFat(String(food.fat));
    setSearch("");
  }

  function fillFoodFromBarcode(food: {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }) {
    setName(food.name);
    setCalories(String(food.calories));
    setProtein(String(food.protein));
    setCarbs(String(food.carbs));
    setFat(String(food.fat));
  }

  function askAI() {
    const question = aiQuestion.toLowerCase();

    if (question.trim() === "") {
      setAiAnswer("Ask me something like: how many calories in egg?");
      return;
    }

    const foundFood = foodDatabase.find((food) =>
      question.includes(food.name.toLowerCase())
    );

    if (foundFood) {
      setAiAnswer(
        `${foundFood.name} (${foundFood.serving}) has about ${foundFood.calories} kcal, ${foundFood.protein}g protein, ${foundFood.carbs}g carbs, and ${foundFood.fat}g fat. ${foundFood.note}`
      );
      return;
    }

    if (question.includes("high protein") || question.includes("protein")) {
      const bestProteinFoods = [...foodDatabase]
        .sort((a, b) => b.protein - a.protein)
        .slice(0, 3)
        .map((food) => `${food.name} (${food.protein}g protein)`)
        .join(", ");

      setAiAnswer(`Good high-protein options are: ${bestProteinFoods}.`);
      return;
    }

    if (question.includes("lose weight") || question.includes("cutting")) {
      setAiAnswer(
        "For losing weight, focus on high-protein and lower-calorie foods. Chicken breast, egg, and Greek yogurt are good options. Try to stay close to your daily calorie target."
      );
      return;
    }

    if (question.includes("carbs") || question.includes("energy")) {
      setAiAnswer(
        "For carbs and energy, rice, oats, and banana are good options. They are useful before training or when you need more energy."
      );
      return;
    }

    setAiAnswer(
      "I do not know that food yet. For now, I can answer about egg, chicken breast, rice, banana, salmon, oats, and Greek yogurt."
    );
  }

  function addFood() {
    if (name.trim() === "") return;

    const newFood: FoodItem = {
      id: Date.now(),
      meal,
      name,
      calories: positiveNumber(calories),
      protein: positiveNumber(protein),
      carbs: positiveNumber(carbs),
      fat: positiveNumber(fat),
    };

    setFoods((oldFoods) => [...oldFoods, newFood]);

    setName("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
  }

  function deleteFood(id: number) {
    setFoods((oldFoods) => oldFoods.filter((food) => food.id !== id));
  }

  function clearAll() {
    setFoods([]);
  }

  return (
    <div style={pageStyle}>
      <div style={appShellStyle}>
        <section style={logoHeroCardStyle}>
          <CaloriqoLogo />

          <p style={taglineStyle}>
            TRACK CALORIES.{" "}
            <span style={{ color: BRAND_GREEN }}>FUEL PROGRESS.</span>{" "}
            BECOME UNSTOPPABLE.
          </p>

          <p style={heroDescriptionStyle}>
            A clean calorie tracker for logging meals, tracking macros,
            managing goals, scanning barcodes, and getting simple food help.
          </p>

          <div style={featurePillRowStyle}>
            <FeaturePill title="Macro Tracking" />
            <FeaturePill title="Barcode Scan" />
            <FeaturePill title="Goal Dashboard" />
          </div>
        </section>

        <section style={sectionCardStyle}>
          <div style={sectionHeaderStyle}>
            <div>
              <p style={sectionEyebrowStyle}>PROFILE</p>
              <h2 style={sectionTitleStyle}>Profile / Goals</h2>
            </div>

            <span style={sectionBadgeStyle}>
              Maintenance: {maintenanceCalories} kcal
            </span>
          </div>

          <div style={responsiveGridStyle}>
            <InputWithLabel
              label="Age"
              value={age}
              onChange={(value) => setAge(cleanPositiveInput(value))}
              type="number"
            />

            <SelectWithLabel
              label="Gender"
              value={gender}
              onChange={(value) => setGender(value as GenderType)}
              options={["Male", "Female"]}
            />

            <InputWithLabel
              label="Height"
              unit="cm"
              value={height}
              onChange={(value) => setHeight(cleanPositiveInput(value))}
              type="number"
            />

            <InputWithLabel
              label="Weight"
              unit="kg"
              value={weight}
              onChange={(value) => setWeight(cleanPositiveInput(value))}
              type="number"
            />

            <SelectWithLabel
              label="Activity"
              value={activity}
              onChange={(value) => setActivity(value as ActivityType)}
              options={["Sedentary", "Light", "Moderate", "Active", "Very Active"]}
            />

            <SelectWithLabel
              label="Goal"
              value={goal}
              onChange={(value) => setGoal(value as GoalType)}
              options={["Lose Weight", "Maintain Weight", "Gain Weight"]}
            />

            <div style={customTargetBoxStyle}>
              <label style={checkboxLabelStyle}>
                <input
                  type="checkbox"
                  checked={useCustomTarget}
                  onChange={(e) => setUseCustomTarget(e.target.checked)}
                />
                Use my own calorie target
              </label>

              <input
                type="number"
                min="0"
                value={customTarget}
                onChange={(e) => {
                  setCustomTarget(cleanPositiveInput(e.target.value));
                  setHiddenFeedbackKey("");
                }}
                placeholder="Daily calories"
                disabled={!useCustomTarget}
                style={{
                  ...customTargetInputStyle,
                  opacity: useCustomTarget ? 1 : 0.55,
                }}
              />

              <p style={customTargetNoteStyle}>
                {useCustomTarget
                  ? "Your manual target is active."
                  : `Auto target: ${calculatedTarget} kcal`}
              </p>
            </div>
          </div>
        </section>

        {targetFeedback.key !== hiddenFeedbackKey && (
          <div style={targetFeedback.style}>
            <span>{targetFeedback.message}</span>

            <button
              onClick={() => setHiddenFeedbackKey(targetFeedback.key)}
              style={hideMessageButtonStyle}
            >
              Don’t show this
            </button>
          </div>
        )}

        <section style={sectionCardStyle}>
          <div style={sectionHeaderStyle}>
            <div>
              <p style={sectionEyebrowStyle}>MACROS</p>
              <h2 style={sectionTitleStyle}>Nutrition Overview</h2>
            </div>
          </div>

          <div style={summaryGridStyle}>
            <BigSummaryCard
              title="Protein"
              value={totalProtein}
              unit="g"
              color={BRAND_GREEN}
            />

            <BigSummaryCard
              title="Carbs"
              value={totalCarbs}
              unit="g"
              color={BRAND_ORANGE}
            />

            <BigSummaryCard
              title="Fat"
              value={totalFat}
              unit="g"
              color={BRAND_DARK}
            />

            <BigSummaryCard
              title="Maintenance"
              value={maintenanceCalories}
              unit="kcal"
            />

            <BigSummaryCard
              title="Target"
              value={calorieTarget}
              unit="kcal"
            />

            <BigSummaryCard
              title="Consumed"
              value={totalCalories}
              unit="kcal"
            />

            <BigSummaryCard
              title="Remaining"
              value={remainingCalories}
              unit="kcal"
              color={remainingCalories >= 0 ? BRAND_GREEN : "#dc2626"}
            />
          </div>
        </section>

        <section style={twoColumnGridStyle}>
          <div style={sectionCardStyle}>
            <div style={sectionHeaderStyle}>
              <div>
                <p style={sectionEyebrowStyle}>FOODS</p>
                <h2 style={sectionTitleStyle}>Search / Add Food</h2>
              </div>
            </div>

            <input
              placeholder="Search food, e.g. egg, chicken, rice"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={inputStyle}
            />

            {search.trim() !== "" && (
              <div style={{ marginTop: "12px" }}>
                {searchedDatabaseFoods.length === 0 ? (
                  <p style={emptyTextStyle}>No food found yet.</p>
                ) : (
                  searchedDatabaseFoods.map((food) => (
                    <button
                      key={food.name}
                      onClick={() => selectFood(food)}
                      style={foodResultStyle}
                    >
                      <strong style={{ color: BRAND_DARK }}>{food.name}</strong>

                      <p style={foodResultSubStyle}>
                        {food.serving} — {food.calories} kcal, {food.protein}g
                        protein, {food.carbs}g carbs, {food.fat}g fat
                      </p>
                    </button>
                  ))
                )}
              </div>
            )}

            <div style={mealButtonRowStyle}>
              {meals.map((mealName) => (
                <button
                  key={mealName}
                  onClick={() => setMeal(mealName)}
                  style={{
                    ...mealButtonStyle,
                    background: meal === mealName ? BRAND_GREEN : "#f3f4f6",
                    color: meal === mealName ? "white" : BRAND_DARK,
                    border:
                      meal === mealName
                        ? `1px solid ${BRAND_GREEN}`
                        : "1px solid #e5e7eb",
                  }}
                >
                  {mealName}
                </button>
              ))}
            </div>

            <div style={currentlyAddingStyle}>
              <strong>Adding to:</strong> {meal}
            </div>

            <div style={formStackStyle}>
              <InputWithLabel
                label="Food"
                value={name}
                onChange={setName}
                placeholder="Food name"
              />

              <LabeledInput
                label="Calories"
                unit="kcal"
                value={calories}
                onChange={(value) => setCalories(cleanPositiveInput(value))}
              />

              <LabeledInput
                label="Protein"
                unit="g"
                value={protein}
                onChange={(value) => setProtein(cleanPositiveInput(value))}
              />

              <LabeledInput
                label="Carbs"
                unit="g"
                value={carbs}
                onChange={(value) => setCarbs(cleanPositiveInput(value))}
              />

              <LabeledInput
                label="Fat"
                unit="g"
                value={fat}
                onChange={(value) => setFat(cleanPositiveInput(value))}
              />
            </div>

            <button onClick={addFood} style={primaryButtonStyle}>
              + Add to {meal}
            </button>
          </div>

          <div style={sectionCardStyle}>
            <div style={sectionHeaderStyle}>
              <div>
                <p style={sectionEyebrowStyle}>LOG</p>
                <h2 style={sectionTitleStyle}>Today’s Meals</h2>
              </div>

              <button onClick={clearAll} style={secondaryButtonStyle}>
                Clear Day
              </button>
            </div>

            {foods.length === 0 ? (
              <p style={emptyTextStyle}>No food added yet.</p>
            ) : (
              usedMeals.map((mealName) => {
                const mealFoods = foods.filter((food) => food.meal === mealName);
                const mealCalories = mealFoods.reduce(
                  (sum, food) => sum + food.calories,
                  0
                );

                return (
                  <div key={mealName} style={mealCardStyle}>
                    <div style={mealHeaderStyle}>
                      <h3 style={{ margin: 0, color: BRAND_DARK }}>
                        {mealName}
                      </h3>

                      <strong style={{ color: BRAND_GREEN }}>
                        {mealCalories} kcal
                      </strong>
                    </div>

                    {mealFoods.map((food) => (
                      <div key={food.id} style={foodRowStyle}>
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ color: BRAND_DARK }}>
                            {food.name}
                          </strong>

                          <p style={mealFoodMetaStyle}>
                            {food.calories} kcal · {food.protein}g protein ·{" "}
                            {food.carbs}g carbs · {food.fat}g fat
                          </p>
                        </div>

                        <button
                          onClick={() => deleteFood(food.id)}
                          style={deleteButtonStyle}
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section style={sectionCardStyle}>
          <div style={sectionHeaderStyle}>
            <div>
              <p style={sectionEyebrowStyle}>DASHBOARD</p>
              <h2 style={sectionTitleStyle}>Your Daily Snapshot</h2>
            </div>

            <div style={fireBadgeStyle}>🔥</div>
          </div>

          <div style={snapshotGridStyle}>
            <CalorieCircle
              consumed={totalCalories}
              target={calorieTarget}
              remaining={remainingCalories}
            />

            <div style={quickStatsStyle}>
              <BigSummaryCard
                title="Daily Target"
                value={calorieTarget}
                unit="kcal"
              />

              <BigSummaryCard
                title="Consumed"
                value={totalCalories}
                unit="kcal"
              />

              <BigSummaryCard
                title="Remaining"
                value={remainingCalories}
                unit="kcal"
                color={remainingCalories >= 0 ? BRAND_GREEN : "#dc2626"}
              />

              <BigSummaryCard
                title="Meals Logged"
                value={foods.length}
                unit="items"
              />
            </div>
          </div>
        </section>

        <BarcodeScanner onFoodFound={fillFoodFromBarcode} />
      </div>

      {aiOpen && (
        <div style={floatingChatStyle}>
          <div style={floatingChatHeaderStyle}>
            <strong style={{ color: BRAND_DARK }}>AI Food Assistant</strong>

            <button onClick={() => setAiOpen(false)} style={closeButtonStyle}>
              ×
            </button>
          </div>

          <p style={floatingHelpTextStyle}>
            Ask: “How many calories in egg?” or “What is high protein?”
          </p>

          <input
            placeholder="Ask about food..."
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            style={inputStyle}
          />

          <button onClick={askAI} style={primaryButtonStyle}>
            Ask
          </button>

          {aiAnswer && <div style={aiAnswerStyle}>{aiAnswer}</div>}
        </div>
      )}

      <button onClick={() => setAiOpen(true)} style={floatingAIButtonStyle}>
        Ask AI
      </button>
    </div>
  );
}

function CaloriqoLogo() {
  return (
    <div style={logoBlockStyle}>
      <div style={logoIconOuterStyle}>
        <div style={logoRingStyle}>
          <div style={logoFlameStyle}>🔥</div>
          <div style={logoCheckStyle}>✓</div>
        </div>
      </div>

      <div style={{ minWidth: 0 }}>
        <h1 style={logoTextStyle}>
          Calori<span style={{ color: BRAND_GREEN }}>qo</span>
        </h1>
      </div>
    </div>
  );
}

function BarcodeScanner({
  onFoodFound,
}: {
  onFoodFound: (food: {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [barcode, setBarcode] = useState("");
  const [manualBarcode, setManualBarcode] = useState("");

  async function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus(
        "Camera is not available in this browser. Try Chrome, Safari, or Edge."
      );
      return;
    }

    try {
      setStatus("Opening camera... Please allow camera permission.");

      let stream: MediaStream;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        await videoRef.current.play();
      }

      setCameraOpen(true);
      setStatus("Camera opened. Point it at a barcode, then press Scan Barcode.");
    } catch (error) {
      console.error(error);

      setStatus(
        "Camera could not open. Check browser camera permission. It usually works on HTTPS or localhost. If you are inside an online preview, open the app in a real browser tab."
      );
    }
  }

  function closeCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    streamRef.current = null;
    setCameraOpen(false);
    setStatus("");
  }

  async function scanBarcode() {
    try {
      const BarcodeDetectorClass = (window as any).BarcodeDetector;

      if (!BarcodeDetectorClass) {
        setStatus(
          "Barcode scanning is not supported in this browser. The camera can open, but barcode reading may not work. You can type the barcode manually below."
        );
        return;
      }

      if (!videoRef.current) {
        setStatus("Camera video is not ready yet.");
        return;
      }

      setStatus("Scanning barcode...");

      const detector = new BarcodeDetectorClass({
        formats: ["ean_13", "ean_8", "upc_a", "upc_e"],
      });

      const barcodes = await detector.detect(videoRef.current);

      if (!barcodes || barcodes.length === 0) {
        setStatus("No barcode found. Try holding the barcode closer and keep it still.");
        return;
      }

      const code = barcodes[0].rawValue;
      setBarcode(code);
      setManualBarcode(code);
      setStatus(`Barcode found: ${code}. Searching food database...`);

      await findFoodFromBarcode(code);
    } catch (error) {
      console.error(error);
      setStatus("Something went wrong while scanning. You can type the barcode manually.");
    }
  }

  async function findFoodFromBarcode(code: string) {
    if (!code.trim()) {
      setStatus("Please enter a barcode first.");
      return;
    }

    try {
      setStatus("Searching barcode database...");

      const response = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${code}.json`
      );

      const data = await response.json();

      if (!data.product) {
        setStatus("Food not found from this barcode.");
        return;
      }

      const product = data.product;
      const nutrients = product.nutriments || {};

      const foundFood = {
        name: product.product_name || "Scanned Food",
        calories: Math.round(nutrients["energy-kcal_100g"] || 0),
        protein: Number((nutrients["proteins_100g"] || 0).toFixed(1)),
        carbs: Number((nutrients["carbohydrates_100g"] || 0).toFixed(1)),
        fat: Number((nutrients["fat_100g"] || 0).toFixed(1)),
      };

      onFoodFound(foundFood);

      setBarcode(code);
      setStatus(
        `Found: ${foundFood.name}. Nutrition auto-filled per 100g. You can edit the numbers before adding.`
      );
    } catch (error) {
      console.error(error);
      setStatus("Could not search barcode database. Check your internet.");
    }
  }

  return (
    <section style={sectionCardStyle}>
      <div style={sectionHeaderStyle}>
        <div>
          <p style={sectionEyebrowStyle}>SCANNER</p>
          <h2 style={sectionTitleStyle}>Camera / Barcode Scanner</h2>
        </div>
      </div>

      <p style={heroDescriptionStyle}>
        Scan a product barcode. If the product is found, the nutrition will
        auto-fill above in the Add Food section.
      </p>

      {!cameraOpen ? (
        <button onClick={openCamera} style={primaryButtonStyle}>
          Open Camera
        </button>
      ) : (
        <>
          <video
            ref={videoRef}
            style={videoStyle}
            playsInline
            muted
            autoPlay
          />

          <div style={videoButtonGridStyle}>
            <button onClick={scanBarcode} style={primaryButtonStyle}>
              Scan Barcode
            </button>

            <button onClick={closeCamera} style={secondaryButtonStyle}>
              Close Camera
            </button>
          </div>
        </>
      )}

      <div style={{ marginTop: "16px" }}>
        <label style={{ display: "block" }}>
          <span style={inputLabelStyle}>Or type barcode manually</span>

          <div style={inputWrapStyle}>
            <input
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              placeholder="Example: 5000159484695"
              style={plainInputStyle}
            />
          </div>
        </label>

        <button
          onClick={() => findFoodFromBarcode(manualBarcode)}
          style={secondaryGreenButtonStyle}
        >
          Search Barcode
        </button>
      </div>

      {barcode && (
        <p style={barcodeTextStyle}>
          Last barcode: <strong>{barcode}</strong>
        </p>
      )}

      {status && <div style={scannerStatusStyle}>{status}</div>}

      <div style={scannerNoteStyle}>
        Camera access depends on the browser. It usually needs HTTPS, localhost,
        and camera permission. If barcode scanning is not supported, type the
        barcode manually.
      </div>
    </section>
  );
}

function calculateMaintenanceCalories({
  age,
  gender,
  height,
  weight,
  activity,
}: {
  age: number;
  gender: GenderType;
  height: number;
  weight: number;
  activity: ActivityType;
}) {
  if (!age || !height || !weight) return 0;

  const bmr =
    10 * weight + 6.25 * height - 5 * age + (gender === "Male" ? 5 : -161);

  const activityMultiplier: Record<ActivityType, number> = {
    Sedentary: 1.2,
    Light: 1.375,
    Moderate: 1.55,
    Active: 1.725,
    "Very Active": 1.9,
  };

  return Math.round(Math.max(bmr * activityMultiplier[activity], 0));
}

function calculateCalorieTarget({
  age,
  gender,
  height,
  weight,
  activity,
  goal,
}: {
  age: number;
  gender: GenderType;
  height: number;
  weight: number;
  activity: ActivityType;
  goal: GoalType;
}) {
  const maintenance = calculateMaintenanceCalories({
    age,
    gender,
    height,
    weight,
    activity,
  });

  if (goal === "Lose Weight") return Math.round(Math.max(maintenance - 600, 0));
  if (goal === "Gain Weight") return Math.round(maintenance + 300);

  return Math.round(maintenance);
}

function getTargetFeedback(target: number, maintenance: number): Feedback {
  if (!target || !maintenance) {
    return {
      key: "missing",
      message: "Enter your profile details to see feedback on your calorie target.",
      style: infoBoxStyle,
    };
  }

  const difference = target - maintenance;
  const deficit = maintenance - target;

  if (target < 800) {
    return {
      key: `danger-under-800-${target}`,
      message:
        "⚠️ Extremely low target: this is very low for most adults and may affect energy, training, mood, and recovery.",
      style: dangerBoxStyle,
    };
  }

  if (target < 1200) {
    return {
      key: `danger-under-1200-${target}`,
      message:
        "⚠️ Very low target: this may be too low for many adults and could make training and recovery harder.",
      style: dangerBoxStyle,
    };
  }

  if (difference > 600) {
    return {
      key: `surplus-high-${target}`,
      message:
        "📈 High surplus: your target is far above maintenance. This may help weight gain, but fat gain may rise too.",
      style: warningBoxStyle,
    };
  }

  if (difference > 300) {
    return {
      key: `surplus-moderate-${target}`,
      message:
        "📈 Moderate surplus: your target is above maintenance and can support weight or muscle gain.",
      style: infoBoxStyle,
    };
  }

  if (Math.abs(difference) <= 100) {
    return {
      key: `maintenance-${target}`,
      message:
        "✅ Maintenance range: your target is very close to your estimated maintenance calories.",
      style: goodBoxStyle,
    };
  }

  if (deficit > 0 && deficit <= 300) {
    return {
      key: `small-deficit-${target}`,
      message:
        "✅ Small deficit: your target is slightly below maintenance. This is usually easier to stick to.",
      style: goodBoxStyle,
    };
  }

  if (deficit > 300 && deficit <= 600) {
    return {
      key: `sensible-deficit-${target}`,
      message:
        "✅ Moderate deficit: your target is below maintenance by a sensible amount for many people.",
      style: goodBoxStyle,
    };
  }

  if (deficit > 600 && deficit <= 900) {
    return {
      key: `aggressive-deficit-${target}`,
      message:
        "⚠️ Aggressive deficit: your target is quite far below maintenance. Watch your training, recovery, sleep, and mood.",
      style: warningBoxStyle,
    };
  }

  return {
    key: `very-aggressive-deficit-${target}`,
    message:
      "⚠️ Very aggressive deficit: your target is much lower than maintenance and may be difficult to sustain.",
    style: dangerBoxStyle,
  };
}

function CalorieCircle({
  consumed,
  target,
  remaining,
}: {
  consumed: number;
  target: number;
  remaining: number;
}) {
  const progress = target > 0 ? Math.min((consumed / target) * 100, 100) : 0;

  return (
    <div style={calorieCircleCardStyle}>
      <div
        style={{
          ...calorieCircleStyle,
          background: `conic-gradient(${BRAND_GREEN} ${progress}%, #e5e7eb 0%)`,
        }}
      >
        <div style={calorieCircleInnerStyle}>
          <h2 style={calorieCircleNumberStyle}>{consumed}</h2>

          <p style={calorieCircleLabelStyle}>kcal consumed</p>

          <strong
            style={{
              color: remaining >= 0 ? BRAND_GREEN : "#dc2626",
              fontSize: "14px",
            }}
          >
            {remaining} kcal left
          </strong>
        </div>
      </div>

      <p style={calorieCircleFooterStyle}>Daily goal: {target} kcal</p>
    </div>
  );
}

function BigSummaryCard({
  title,
  value,
  unit,
  color = BRAND_DARK,
}: {
  title: string;
  value: number;
  unit: string;
  color?: string;
}) {
  return (
    <div style={summaryCardStyle}>
      <p style={summaryTitleStyle}>{title}</p>
      <h2 style={{ ...summaryValueStyle, color }}>{value}</h2>
      <p style={summaryUnitStyle}>{unit}</p>
    </div>
  );
}

function FeaturePill({ title }: { title: string }) {
  return <div style={featurePillStyle}>{title}</div>;
}

function InputWithLabel({
  label,
  unit,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  unit?: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label style={{ display: "block" }}>
      <span style={inputLabelStyle}>{label}</span>

      <div style={inputWrapStyle}>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={type}
          min={type === "number" ? "0" : undefined}
          placeholder={placeholder}
          style={plainInputStyle}
        />

        {unit && <span style={inputUnitStyle}>{unit}</span>}
      </div>
    </label>
  );
}

function SelectWithLabel({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label style={{ display: "block" }}>
      <span style={inputLabelStyle}>{label}</span>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={selectStyle}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function LabeledInput({
  label,
  unit,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div style={labeledInputStyle}>
      <span style={labeledInputLabelStyle}>{label}</span>

      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={numberInputStyle}
      />

      <span style={labeledInputUnitStyle}>{unit}</span>
    </div>
  );
}

const pageStyle: CSSProperties = {
  minHeight: "100vh",
  background: "linear-gradient(180deg, #f3f4f6 0%, #f9fafb 100%)",
  padding: "20px 14px 90px",
  boxSizing: "border-box",
  fontFamily: "Arial, Helvetica, sans-serif",
  overflowX: "hidden",
  colorScheme: "light",
};

const appShellStyle: CSSProperties = {
  maxWidth: "1200px",
  margin: "0 auto",
  display: "grid",
  gap: "16px",
};

const logoHeroCardStyle: CSSProperties = {
  background: "#ffffff",
  borderRadius: "28px",
  border: "1px solid #e5e7eb",
  boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)",
  padding: "22px",
  overflow: "hidden",
};

const logoBlockStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "16px",
  flexWrap: "wrap",
  minWidth: 0,
};

const logoIconOuterStyle: CSSProperties = {
  width: "92px",
  height: "92px",
  borderRadius: "28px",
  background: BRAND_DARK,
  display: "grid",
  placeItems: "center",
  boxShadow: "0 16px 35px rgba(15, 23, 42, 0.18)",
  flexShrink: 0,
};

const logoRingStyle: CSSProperties = {
  width: "66px",
  height: "66px",
  borderRadius: "50%",
  border: `7px solid ${BRAND_GREEN}`,
  borderLeftColor: "#ffffff",
  display: "grid",
  placeItems: "center",
  position: "relative",
  background: "#ffffff",
};

const logoFlameStyle: CSSProperties = {
  fontSize: "34px",
  lineHeight: 1,
};

const logoCheckStyle: CSSProperties = {
  position: "absolute",
  bottom: "2px",
  right: "3px",
  width: "31px",
  height: "31px",
  borderRadius: "50%",
  background: BRAND_GREEN,
  color: "white",
  display: "grid",
  placeItems: "center",
  fontSize: "23px",
  fontWeight: "bold",
  boxShadow: "0 4px 10px rgba(85, 185, 56, 0.28)",
};

const logoTextStyle: CSSProperties = {
  margin: 0,
  color: BRAND_DARK,
  fontSize: "clamp(42px, 7vw, 68px)",
  letterSpacing: "-2.8px",
  lineHeight: 1,
  wordBreak: "break-word",
};

const taglineStyle: CSSProperties = {
  margin: "18px 0 10px",
  color: BRAND_DARK,
  fontWeight: "bold",
  letterSpacing: "1.5px",
  lineHeight: 1.5,
  fontSize: "13px",
};

const heroDescriptionStyle: CSSProperties = {
  margin: 0,
  color: "#6b7280",
  lineHeight: 1.7,
  maxWidth: "650px",
};

const featurePillRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
  marginTop: "18px",
};

const featurePillStyle: CSSProperties = {
  padding: "10px 14px",
  borderRadius: "999px",
  background: "#f3f4f6",
  border: "1px solid #e5e7eb",
  color: BRAND_DARK,
  fontWeight: "bold",
  fontSize: "13px",
};

const sectionCardStyle: CSSProperties = {
  background: "#ffffff",
  borderRadius: "24px",
  border: "1px solid #e5e7eb",
  boxShadow: "0 16px 35px rgba(15, 23, 42, 0.05)",
  padding: "20px",
  minWidth: 0,
  overflow: "hidden",
  colorScheme: "light",
};

const sectionHeaderStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "16px",
};

const sectionEyebrowStyle: CSSProperties = {
  margin: 0,
  color: BRAND_GREEN,
  fontSize: "12px",
  fontWeight: "bold",
  letterSpacing: "1.3px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "4px 0 0",
  color: BRAND_DARK,
  fontSize: "22px",
};

const sectionBadgeStyle: CSSProperties = {
  background: "#f0fdf4",
  color: BRAND_GREEN,
  border: `1px solid ${BRAND_GREEN}33`,
  padding: "8px 12px",
  borderRadius: "999px",
  fontWeight: "bold",
  fontSize: "13px",
};

const responsiveGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: "12px",
  alignItems: "start",
};

const customTargetBoxStyle: CSSProperties = {
  padding: "12px",
  borderRadius: "16px",
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  colorScheme: "light",
};

const checkboxLabelStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  fontWeight: "bold",
  color: BRAND_DARK,
  fontSize: "13px",
};

const customTargetInputStyle: CSSProperties = {
  marginTop: "8px",
  width: "100%",
  padding: "12px",
  borderRadius: "14px",
  border: "1px solid #d1d5db",
  fontSize: "14px",
  boxSizing: "border-box",
  background: "#ffffff",
  color: BRAND_DARK,
  colorScheme: "light",
};

const customTargetNoteStyle: CSSProperties = {
  margin: "8px 0 0",
  color: "#6b7280",
  fontSize: "12px",
};

const goodBoxStyle: CSSProperties = {
  padding: "14px 16px",
  borderRadius: "18px",
  background: "#f0fdf4",
  border: "1px solid #bbf7d0",
  color: "#166534",
  fontWeight: "bold",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
};

const warningBoxStyle: CSSProperties = {
  padding: "14px 16px",
  borderRadius: "18px",
  background: "#fff7ed",
  border: "1px solid #fed7aa",
  color: "#9a3412",
  fontWeight: "bold",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
};

const dangerBoxStyle: CSSProperties = {
  padding: "14px 16px",
  borderRadius: "18px",
  background: "#fef2f2",
  border: "1px solid #fecaca",
  color: "#991b1b",
  fontWeight: "bold",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
};

const infoBoxStyle: CSSProperties = {
  padding: "14px 16px",
  borderRadius: "18px",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  color: "#1d4ed8",
  fontWeight: "bold",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
};

const hideMessageButtonStyle: CSSProperties = {
  border: "none",
  background: "rgba(255,255,255,0.8)",
  color: BRAND_DARK,
  borderRadius: "999px",
  padding: "8px 12px",
  cursor: "pointer",
  fontWeight: "bold",
};

const summaryGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
  gap: "12px",
};

const summaryCardStyle: CSSProperties = {
  background: BRAND_LIGHT,
  borderRadius: "18px",
  border: "1px solid #e5e7eb",
  padding: "16px",
  textAlign: "center",
  minWidth: 0,
};

const summaryTitleStyle: CSSProperties = {
  margin: 0,
  color: "#6b7280",
  fontSize: "13px",
};

const summaryValueStyle: CSSProperties = {
  margin: "8px 0",
  fontSize: "28px",
  color: BRAND_DARK,
  overflowWrap: "break-word",
};

const summaryUnitStyle: CSSProperties = {
  margin: 0,
  color: "#9ca3af",
  fontSize: "12px",
};

const twoColumnGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
  gap: "16px",
  alignItems: "start",
};

const snapshotGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "16px",
  alignItems: "stretch",
};

const quickStatsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
  gap: "12px",
  minWidth: 0,
};

const fireBadgeStyle: CSSProperties = {
  width: "42px",
  height: "42px",
  borderRadius: "14px",
  display: "grid",
  placeItems: "center",
  background: "#fff7ed",
  border: "1px solid #fdba74",
  fontSize: "20px",
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "13px",
  borderRadius: "14px",
  border: "1px solid #d1d5db",
  fontSize: "14px",
  boxSizing: "border-box",
  outline: "none",
  background: "#ffffff",
  color: BRAND_DARK,
  colorScheme: "light",
};

const inputLabelStyle: CSSProperties = {
  fontWeight: "bold",
  fontSize: "13px",
  color: BRAND_DARK,
};

const inputWrapStyle: CSSProperties = {
  marginTop: "6px",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gap: "8px",
  alignItems: "center",
  padding: "12px",
  border: "1px solid #d1d5db",
  borderRadius: "14px",
  background: "#ffffff",
  colorScheme: "light",
};

const plainInputStyle: CSSProperties = {
  border: "none",
  outline: "none",
  fontSize: "14px",
  width: "100%",
  background: "#ffffff",
  color: BRAND_DARK,
  colorScheme: "light",
};

const inputUnitStyle: CSSProperties = {
  color: "#6b7280",
  fontSize: "13px",
};

const selectStyle: CSSProperties = {
  marginTop: "6px",
  width: "100%",
  padding: "12px",
  borderRadius: "14px",
  border: "1px solid #d1d5db",
  background: "#ffffff",
  fontSize: "14px",
  color: BRAND_DARK,
  outline: "none",
  colorScheme: "light",
};

const foodResultStyle: CSSProperties = {
  width: "100%",
  textAlign: "left",
  padding: "12px",
  borderRadius: "14px",
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  marginBottom: "8px",
  cursor: "pointer",
  colorScheme: "light",
};

const foodResultSubStyle: CSSProperties = {
  margin: "5px 0 0",
  color: "#6b7280",
  lineHeight: 1.5,
};

const mealButtonRowStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginTop: "18px",
};

const mealButtonStyle: CSSProperties = {
  padding: "10px 14px",
  borderRadius: "999px",
  fontSize: "14px",
  fontWeight: "bold",
  cursor: "pointer",
};

const currentlyAddingStyle: CSSProperties = {
  marginTop: "14px",
  padding: "12px",
  background: "#ffffff",
  borderRadius: "14px",
  border: "1px solid #e5e7eb",
  color: BRAND_DARK,
};

const formStackStyle: CSSProperties = {
  display: "grid",
  gap: "10px",
  marginTop: "12px",
};

const labeledInputStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "90px 1fr 50px",
  alignItems: "center",
  gap: "8px",
  padding: "12px",
  border: "1px solid #d1d5db",
  borderRadius: "14px",
  background: "#ffffff",
  colorScheme: "light",
};

const labeledInputLabelStyle: CSSProperties = {
  fontWeight: "bold",
  color: BRAND_DARK,
  fontSize: "14px",
};

const numberInputStyle: CSSProperties = {
  border: "none",
  outline: "none",
  fontSize: "14px",
  width: "100%",
  background: "#ffffff",
  color: BRAND_DARK,
  colorScheme: "light",
};

const labeledInputUnitStyle: CSSProperties = {
  color: "#6b7280",
  fontSize: "13px",
  textAlign: "right",
};

const primaryButtonStyle: CSSProperties = {
  marginTop: "14px",
  width: "100%",
  padding: "14px",
  border: "none",
  borderRadius: "14px",
  background: BRAND_GREEN,
  color: "white",
  fontSize: "16px",
  fontWeight: "bold",
  cursor: "pointer",
  boxShadow: "0 10px 22px rgba(85, 185, 56, 0.18)",
};

const secondaryButtonStyle: CSSProperties = {
  border: "1px solid #e5e7eb",
  background: "#ffffff",
  color: BRAND_DARK,
  borderRadius: "14px",
  padding: "10px 12px",
  cursor: "pointer",
  fontWeight: "bold",
  colorScheme: "light",
};

const secondaryGreenButtonStyle: CSSProperties = {
  marginTop: "10px",
  width: "100%",
  padding: "12px",
  border: `1px solid ${BRAND_GREEN}`,
  borderRadius: "14px",
  background: "#ffffff",
  color: BRAND_GREEN,
  fontSize: "15px",
  fontWeight: "bold",
  cursor: "pointer",
  colorScheme: "light",
};

const mealCardStyle: CSSProperties = {
  marginTop: "14px",
  padding: "14px",
  borderRadius: "18px",
  background: "#ffffff",
  border: "1px solid #e5e7eb",
};

const mealHeaderStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
};

const foodRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gap: "10px",
  alignItems: "center",
  padding: "12px 0",
  borderTop: "1px solid #e5e7eb",
};

const mealFoodMetaStyle: CSSProperties = {
  margin: "5px 0 0",
  color: "#6b7280",
  lineHeight: 1.5,
  wordBreak: "break-word",
};

const deleteButtonStyle: CSSProperties = {
  border: "none",
  background: "#fee2e2",
  color: "#b91c1c",
  borderRadius: "10px",
  padding: "8px 10px",
  cursor: "pointer",
  fontWeight: "bold",
};

const emptyTextStyle: CSSProperties = {
  color: "#6b7280",
  margin: "10px 0 0",
};

const calorieCircleCardStyle: CSSProperties = {
  background: "#ffffff",
  borderRadius: "22px",
  border: "1px solid #e5e7eb",
  padding: "16px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
};

const calorieCircleStyle: CSSProperties = {
  width: "190px",
  height: "190px",
  borderRadius: "50%",
  display: "grid",
  placeItems: "center",
};

const calorieCircleInnerStyle: CSSProperties = {
  width: "135px",
  height: "135px",
  borderRadius: "50%",
  background: "#ffffff",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  textAlign: "center",
  boxShadow: "inset 0 0 10px rgba(15, 23, 42, 0.06)",
};

const calorieCircleNumberStyle: CSSProperties = {
  margin: 0,
  fontSize: "30px",
  color: BRAND_DARK,
};

const calorieCircleLabelStyle: CSSProperties = {
  margin: "4px 0",
  color: "#6b7280",
  fontSize: "13px",
};

const calorieCircleFooterStyle: CSSProperties = {
  margin: "12px 0 0",
  color: "#6b7280",
  textAlign: "center",
  fontSize: "14px",
};

const videoStyle: CSSProperties = {
  width: "100%",
  maxHeight: "320px",
  objectFit: "cover",
  borderRadius: "18px",
  background: "#000000",
  marginTop: "10px",
  border: "1px solid #e5e7eb",
};

const videoButtonGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "10px",
  marginTop: "10px",
};

const scannerStatusStyle: CSSProperties = {
  marginTop: "12px",
  padding: "12px",
  borderRadius: "14px",
  background: "#f0fdf4",
  border: "1px solid #bbf7d0",
  color: "#166534",
};

const scannerNoteStyle: CSSProperties = {
  marginTop: "12px",
  padding: "12px",
  borderRadius: "14px",
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  color: "#6b7280",
  fontSize: "14px",
  lineHeight: 1.5,
};

const barcodeTextStyle: CSSProperties = {
  color: BRAND_DARK,
  marginBottom: 0,
};

const floatingAIButtonStyle: CSSProperties = {
  position: "fixed",
  right: "22px",
  bottom: "22px",
  border: "none",
  background: BRAND_GREEN,
  color: "white",
  padding: "15px 22px",
  borderRadius: "999px",
  fontSize: "16px",
  fontWeight: "bold",
  cursor: "pointer",
  boxShadow: "0 16px 30px rgba(85, 185, 56, 0.28)",
  zIndex: 50,
};

const floatingChatStyle: CSSProperties = {
  position: "fixed",
  right: "22px",
  bottom: "85px",
  width: "330px",
  maxWidth: "calc(100vw - 24px)",
  background: "#ffffff",
  borderRadius: "22px",
  padding: "16px",
  boxShadow: "0 20px 50px rgba(15, 23, 42, 0.18)",
  border: "1px solid #e5e7eb",
  zIndex: 60,
  colorScheme: "light",
};

const floatingChatHeaderStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "10px",
};

const closeButtonStyle: CSSProperties = {
  border: "none",
  background: "#f3f4f6",
  borderRadius: "50%",
  width: "30px",
  height: "30px",
  cursor: "pointer",
  fontSize: "20px",
  lineHeight: "20px",
  color: BRAND_DARK,
};

const floatingHelpTextStyle: CSSProperties = {
  color: "#6b7280",
  fontSize: "13px",
  marginTop: 0,
};

const aiAnswerStyle: CSSProperties = {
  marginTop: "12px",
  padding: "14px",
  background: "#f0fdf4",
  border: "1px solid #bbf7d0",
  borderRadius: "14px",
  color: "#166534",
  lineHeight: 1.5,
  fontSize: "14px",
};