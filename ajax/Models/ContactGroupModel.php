<?php
require_once 'BaseModel.php';

class ContactGroupModel extends BaseModel
{
    protected string $table = 'contactgroup';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
