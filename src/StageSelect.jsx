import { Chip, Header, Label, ListBox, Select } from '@heroui/react';
import { stageGroupByName, stageGroups } from './demoApplications.js';

export default function StageSelect({ className, value, onChange, includeAll = false, inline = false, accessibleLabel }) {
  return (
    <Select aria-label={accessibleLabel} className={className} value={value} onChange={onChange}>
      {!inline && <Label>Этап</Label>}
      <Select.Trigger>
        {inline ? (
          <Chip className={`stage-chip stage-chip--${stageGroupByName.get(value)}`}>{value}</Chip>
        ) : (
          <>
            <Select.Value />
            <Select.Indicator />
          </>
        )}
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {includeAll && <ListBox.Item id="all">Все этапы<ListBox.ItemIndicator /></ListBox.Item>}
          {stageGroups.map((group) => (
            <ListBox.Section key={group.id}>
              <Header>{group.label}</Header>
              {group.stages.map((name) => (
                <ListBox.Item key={name} id={name}>
                  {name}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox.Section>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
