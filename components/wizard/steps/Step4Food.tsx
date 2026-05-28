'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, YesNo, NavButtons } from '../StepCard'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

const MEAL_OPTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks / Dessert']

const COOKING_METHODS = [
  { value: 'volunteers', label: '👨‍🍳 Volunteer cooks', desc: 'Troop/unit members cook for the group' },
  { value: 'catering', label: '🍽️ Catering', desc: 'Professional food service hired' },
  { value: 'each-own', label: '🎒 Each brings their own', desc: 'Participants bring and prepare their own food' },
  { value: 'mixed', label: '🔀 Mixed approach', desc: 'Some meals catered, some self-serve' },
]

export function Step4Food() {
  const { data, updateData, goNext, goBack } = useWizard()

  function toggleMeal(meal: string) {
    const current = data.whichMeals || []
    if (current.includes(meal)) {
      updateData({ whichMeals: current.filter((m) => m !== meal) })
    } else {
      updateData({ whichMeals: [...current, meal] })
    }
  }

  return (
    <StepCard
      icon="🍖"
      title="Food & Catering"
      description="Food planning is one of the most common areas where things fall through the cracks. Let's get ahead of it."
    >
      <div className="space-y-5">
        <FieldGroup label="Will meals / food be served at this event?">
          <YesNo value={!!data.mealsServed} onChange={(v) => updateData({ mealsServed: v })} />
        </FieldGroup>

        {data.mealsServed && (
          <>
            <FieldGroup label="Which meals?" hint="Select all that apply.">
              <div className="flex flex-wrap gap-2">
                {MEAL_OPTIONS.map((meal) => (
                  <button
                    key={meal}
                    type="button"
                    onClick={() => toggleMeal(meal)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm border transition-colors',
                      (data.whichMeals || []).includes(meal)
                        ? 'bg-scout-green text-white border-scout-green'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                    )}
                  >
                    {meal}
                  </button>
                ))}
              </div>
            </FieldGroup>

            <FieldGroup label="How will food be prepared?">
              <div className="grid grid-cols-2 gap-3">
                {COOKING_METHODS.map(({ value, label, desc }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => updateData({ cookingMethod: value as 'volunteers' | 'catering' | 'each-own' | 'mixed' })}
                    className={cn(
                      'p-3 rounded-lg border text-left transition-colors',
                      data.cookingMethod === value
                        ? 'border-scout-green bg-scout-green/5'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <div className={cn('text-sm font-medium', data.cookingMethod === value ? 'text-scout-green' : 'text-gray-900')}>{label}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
                  </button>
                ))}
              </div>
            </FieldGroup>

            <FieldGroup
              label="Do you need to account for dietary restrictions?"
              hint="Allergies, vegetarian/vegan, kosher, gluten-free, etc."
            >
              <YesNo value={!!data.dietaryConsiderations} onChange={(v) => updateData({ dietaryConsiderations: v })} />
              {data.dietaryConsiderations && (
                <p className="text-xs text-gray-500 mt-1">We'll schedule a task to collect dietary info from participants 3 weeks before the event.</p>
              )}
            </FieldGroup>

            {(data.cookingMethod === 'volunteers' || data.cookingMethod === 'mixed') && (
              <FieldGroup
                label="Will camp cooking equipment be needed?"
                hint="Propane stoves, Dutch ovens, cast iron, coolers, etc."
              >
                <YesNo value={!!data.campCookingEquipment} onChange={(v) => updateData({ campCookingEquipment: v })} />
              </FieldGroup>
            )}
          </>
        )}

        {!data.mealsServed && (
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
            No food tasks will be generated. You can always add a custom food-related task later.
          </div>
        )}
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
