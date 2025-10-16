<?php


use ArgumentCountError;

class Arr implements  \Iterator
{
    public array $arr = [];
    private int $position = 0;

    public function push($key = null, $value = null): static
    {
        if (isset($key)) {
            $this->arr[$key] = $value;
        } else {
            $this->arr[$this->count()] = $value;
        }
        return $this;
    }

    public function count(): int
    {
        return count($this->arr);
    }

    public function remove($key): static
    {
        unset($this->arr[$key]);
        return $this;
    }
    public function map(callable $callback){
        $keys = array_keys($this->arr);

        try {
            $items = array_map($callback, $this->arr, $keys);
        } catch (ArgumentCountError) {
            $items = array_map($callback, $this->arr);
        }

        return array_combine($keys, $items);
    }
    public function first($default=null): mixed{
        if(empty($this->arr)){
            return null;
        }
        foreach($this->arr as $arr){
            return $arr;
        }
        return $default;
    }
    public function sortBy($property, $direction = 'asc'): static
    {
        usort($this->arr, function ($a, $b) use ($property, $direction) {
            if ($direction === 'desc') {
                return $b[$property] <=> $a[$property];
            }
            return $a[$property] <=> $b[$property];
        });

        return $this;
    }

    public function current()
    {
        return $this->arr[$this->position];
    }

    public function next(): void
    {
        $this->position++;
    }

    public function key()
    {
        return $this->position;
    }

    public function valid(): bool
    {
        return isset($this->arr[$this->position]);
    }

    public function rewind(): void
    {
        $this->position = 0;
    }
}