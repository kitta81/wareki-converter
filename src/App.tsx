import {
  Button,
  Card,
  Container,
  Group,
  MantineProvider,
  NativeSelect,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { ResultCard } from './components/ResultCard';
import {
  ERA_SUMMARIES,
  formatWareki,
  inputsForWesternYear,
  maxEraYear,
  warekiToWestern,
  westernToWareki,
} from './domain/logic';
import { loadInputs, saveInputs } from './domain/storage';
import { ERAS, defaultInputs, type CalcInputs } from './domain/types';

export default function App() {
  const [inputs, setInputs] = useState<CalcInputs>(() => loadInputs());

  useEffect(() => {
    saveInputs(inputs);
  }, [inputs]);

  function update(key: keyof CalcInputs) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.currentTarget.value;
      setInputs((prev) => ({ ...prev, [key]: value }));
    };
  }

  const wareki = westernToWareki(inputs.westernYear);
  const western = warekiToWestern(inputs.era, inputs.eraYear);
  const eraMax = maxEraYear(inputs.era);

  return (
    <MantineProvider defaultColorScheme="auto">
      <Container size="sm" py="xl">
        <Stack gap="lg">
          <div>
            <Title order={1}>和暦・西暦変換ツール</Title>
            <Text c="dimmed">
              西暦と和暦（明治〜令和）を年単位で相互変換します。改元の境界年は両方の元号で表示し、1年は「元年」と表示します。入力はブラウザの
              localStorage に保存され、再訪時に復元されます。
            </Text>
          </div>

          <Card withBorder padding="lg">
            <Stack gap="md">
              <Title order={2} size="h4">
                西暦から和暦へ
              </Title>
              <TextInput
                type="number"
                inputMode="numeric"
                min={1868}
                max={2100}
                label="西暦（年）"
                aria-label="西暦（年）"
                value={inputs.westernYear}
                onChange={update('westernYear')}
              />
              {wareki === null && (
                <Text c="red" size="sm" role="alert">
                  西暦は1868年から2100年までの整数で入力してください。
                </Text>
              )}
              <ResultCard
                copyable
                label="西暦から和暦への変換結果"
                rows={[
                  {
                    label: '和暦',
                    value: wareki ? wareki.map((w) => w.label).join('・') : '—',
                    emphasized: true,
                  },
                  { label: '西暦', value: wareki ? `${inputs.westernYear.trim()}年` : '—' },
                ]}
              />
              <Text c="dimmed" size="sm">
                1912年・1926年・1989年・2019年は改元の年のため、両方の元号で表示します。
              </Text>
            </Stack>
          </Card>

          <Card withBorder padding="lg">
            <Stack gap="md">
              <Title order={2} size="h4">
                和暦から西暦へ
              </Title>
              <Group grow>
                <NativeSelect
                  label="元号"
                  aria-label="元号"
                  value={inputs.era}
                  onChange={update('era')}
                  data={ERAS.map((era) => ({ value: era.name, label: era.name }))}
                />
                <TextInput
                  type="number"
                  inputMode="numeric"
                  min={1}
                  label="和暦年"
                  aria-label="和暦年"
                  value={inputs.eraYear}
                  onChange={update('eraYear')}
                />
              </Group>
              {western === null && (
                <Text c="red" size="sm" role="alert">
                  {inputs.era}は1年から{eraMax}年までの整数で入力してください。
                </Text>
              )}
              <ResultCard
                copyable
                label="和暦から西暦への変換結果"
                rows={[
                  {
                    label: '西暦',
                    value: western === null ? '—' : `${western}年`,
                    emphasized: true,
                  },
                  {
                    label: '和暦',
                    value:
                      western === null
                        ? '—'
                        : formatWareki(inputs.era, Number(inputs.eraYear.trim())),
                  },
                ]}
              />
            </Stack>
          </Card>

          <Card withBorder padding="lg" role="region" aria-label="年数一覧">
            <Stack gap="md">
              <Title order={2} size="h4">
                元号ごとの年数
              </Title>
              <Stack gap="xs">
                {ERA_SUMMARIES.map((era) => (
                  <Stack key={era.name} gap={0}>
                    <Group justify="space-between">
                      <Group gap="xs">
                        <Text>{era.name}</Text>
                        <Text c="dimmed" size="sm">
                          {era.startYear}年〜{era.endYear}年
                        </Text>
                      </Group>
                      <Text fw={700}>{era.yearCount}年分</Text>
                    </Group>
                    <Text c="dimmed" size="sm">
                      開始日: {era.startDateLabel}
                    </Text>
                  </Stack>
                ))}
              </Stack>
              <Text c="dimmed" size="sm">
                令和は西暦2100年（このツールの上限）までの年数です。改元の年は両方の元号に数えます。
              </Text>
            </Stack>
          </Card>

          <Group grow>
            <Button
              variant="default"
              onClick={() => {
                const current = inputsForWesternYear(new Date().getFullYear());
                if (current !== null) setInputs(current);
              }}
            >
              今年を入力
            </Button>
            <Button variant="default" onClick={() => setInputs(defaultInputs())}>
              初期値に戻す
            </Button>
          </Group>
        </Stack>
      </Container>
    </MantineProvider>
  );
}
